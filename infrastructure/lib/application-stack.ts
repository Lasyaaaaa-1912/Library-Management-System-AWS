import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as rds from 'aws-cdk-lib/aws-rds';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import * as stepfunctions_tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';

export interface ApplicationStackProps extends cdk.StackProps {
    databaseSecurityGroup: ec2.ISecurityGroup;
    lambdaSecurityGroup?: ec2.ISecurityGroup; // Resolves bin/infrastructure.ts property error
    vpc: ec2.IVpc;
}

export class ApplicationStack extends cdk.Stack {
    public readonly database: rds.DatabaseInstance;
    public readonly dbProxy: rds.DatabaseProxy;
    public readonly databaseSecret: secretsmanager.ISecret;
    public readonly apiHandler: lambda.Function;

    constructor(scope: Construct, id: string, props: ApplicationStackProps) {
        super(scope, id, props);

        // 1. Secrets Management Setup
        this.databaseSecret = new secretsmanager.Secret(this, 'DatabaseSecret', {
        generateSecretString: {
        secretStringTemplate: JSON.stringify({ username: 'postgres' }),
        generateStringKey: 'password',
        excludePunctuation: true,
        includeSpace: false,
        },
        });

        props.databaseSecurityGroup.addIngressRule(
        props.lambdaSecurityGroup,
        ec2.Port.tcp(5432),
        'Allow PostgreSQL access from Lambda'
        );

        // 2. Relational Database & Proxy Instances
        this.database = new rds.DatabaseInstance(this, 'LibraryDatabase', {
            engine: rds.DatabaseInstanceEngine.postgres({ version: rds.PostgresEngineVersion.VER_13 }),
            vpc: props.vpc,
            credentials: rds.Credentials.fromSecret(this.databaseSecret),
            securityGroups: [props.databaseSecurityGroup],
        });

        this.dbProxy = new rds.DatabaseProxy(this, 'LibraryDbProxy', {
            proxyTarget: rds.ProxyTarget.fromInstance(this.database),
            secrets: [this.databaseSecret],
            vpc: props.vpc,
        });

        new cdk.CfnOutput(this, 'DbProxyEndpoint', { value: this.dbProxy.endpoint });

        // 3. Serverless Lambda Core Handler
        this.apiHandler = new lambda.Function(this, 'LibraryApiHandler', {
            runtime: lambda.Runtime.JAVA_11,
            handler: 'com.library.api.StreamLambdaHandler::handleRequest',
            code: lambda.Code.fromAsset('../backend/target/backend-0.0.1-SNAPSHOT.jar'),
            memorySize: 1024,
            timeout: cdk.Duration.seconds(30),
            vpc: props.vpc,
        });

        this.databaseSecret.grantRead(this.apiHandler);

        // 4. Serverless API Gateway Definition
        const api = new apigateway.RestApi(this, 'LibraryApi', {
            restApiName: 'Library Management Service',
            defaultCorsPreflightOptions: {
                allowOrigins: apigateway.Cors.ALL_ORIGINS,
                allowMethods: apigateway.Cors.ALL_METHODS,
            }
        });

        const lambdaIntegration = new apigateway.LambdaIntegration(this.apiHandler);
        const apiResource = api.root.addResource('api');
        const proxyResource = apiResource.addProxy({
            defaultIntegration: lambdaIntegration,
            anyMethod: false
        });

        proxyResource.addMethod('ANY', lambdaIntegration);

        new cdk.CfnOutput(this, 'ApiUrl', { value: api.url });

        // 5. Serverless Database Store (DynamoDB)
        const taskTable = new dynamodb.Table(this, 'LibraryTaskTable', {
            partitionKey: { name: 'taskId', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
        });

        taskTable.grantReadWriteData(this.apiHandler);
        this.apiHandler.addEnvironment('TASK_TABLE_NAME', taskTable.tableName);

        // 6. Async Event Queue Rules & Workflow
        const asyncDlq = new sqs.Queue(this, 'AsyncDlq');

        const invokeLambdaTask = new stepfunctions_tasks.LambdaInvoke(this, 'InvokeApiHandlerForTask', {
            lambdaFunction: this.apiHandler,
            outputPath: '$.Payload',
        });

        const stateMachine = new stepfunctions.StateMachine(this, 'LibraryBackgroundTasks', {
            definition: invokeLambdaTask,
        });

        const dailyRule = new events.Rule(this, 'DailyReminderRule', {
            schedule: events.Schedule.cron({ hour: '0', minute: '0' }),
        });

        dailyRule.addTarget(new targets.SfnStateMachine(stateMachine, {
            deadLetterQueue: asyncDlq,
        }));
    }
}