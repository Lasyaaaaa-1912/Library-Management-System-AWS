import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';

export class NetworkStack extends cdk.Stack {
    public readonly vpc: ec2.IVpc;
    public readonly databaseSecurityGroup: ec2.ISecurityGroup;
    public readonly lambdaSecurityGroup: ec2.ISecurityGroup;

    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        // 1. VPC Definition
        this.vpc = new ec2.Vpc(this, 'LibraryVpc', {
            maxAzs: 2,
            natGateways: 1,
            subnetConfiguration: [
                {
                    cidrMask: 24,
                    name: 'PublicIngress',
                    subnetType: ec2.SubnetType.PUBLIC,
                },
                {
                    cidrMask: 24,
                    name: 'PrivateEgress',
                    subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
                },
                {
                    cidrMask: 24,
                    name: 'IsolatedDatabase',
                    subnetType: ec2.SubnetType.PRIVATE_ISOLATED,
                }
            ],
        });

        // 2. Database Security Group
        this.databaseSecurityGroup = new ec2.SecurityGroup(this, 'DatabaseSG', {
            vpc: this.vpc,
            allowAllOutbound: true,
            description: 'Security group for Library Database',
        });

        // 3. Lambda Security Group
        this.lambdaSecurityGroup = new ec2.SecurityGroup(this, 'LambdaSG', {
            vpc: this.vpc,
            allowAllOutbound: true,
            description: 'Security group for Library API Core Handler',
        });

        // 4. Statically allow internal traffic on 5432 to completely break the dependency cycle
        this.databaseSecurityGroup.addIngressRule(
            this.lambdaSecurityGroup,
            ec2.Port.tcp(5432),
            'Allow Lambda access to PostgreSQL database port'
        );
    }
}