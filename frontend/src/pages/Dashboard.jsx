import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

export default function Dashboard() {
  const [currentTab, setCurrentTab] = useState('sections'); // Toggle state between 'sections' or 'books'
  const [sections, setSections] = useState([]);
  const [books, setBooks] = useState([]);
  const navigate = useNavigate();

  // Load Sections
  useEffect(() => {
    apiClient.get('/sections')
      .then(res => setSections(res.data))
      .catch(err => console.error('Error fetching sections:', err));
  }, []);

  // Load Books
  useEffect(() => {
    apiClient.get('/books')
      .then(res => setBooks(res.data))
      .catch(err => console.error('Error fetching books:', err));
  }, []);

  const handleRequestBook = async (bookId) => {
    const userId = localStorage.getItem('userId') || 1; 
    try {
      await apiClient.post('/issues/request', { userId: Number(userId), bookId: Number(bookId) });
      alert('Book Request submitted successfully to Admin approval row!');
    } catch (err) {
      alert('Failed to submit issuance request tracking details.');
    }
  };

  return (
    <div style={{ backgroundColor: '#7a7a7a', minHeight: '100vh', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar Header */}
      <div style={{ backgroundColor: '#3ea3a3', padding: '10px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', color: '#fff', fontWeight: 'bold', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>📚</span>
          <span>e-Library</span>
        </div>
        <div style={{ flex: 1, maxWidth: '600px', margin: '0 40px' }}>
          <input type="text" placeholder="Search..." style={{ width: '80%', padding: '10px', borderRadius: '4px 0 0 4px', border: 'none', outline: 'none' }} />
          <button style={{ backgroundColor: '#007bff', border: 'none', padding: '10px 15px', color: '#fff', borderRadius: '0 4px 4px 0', cursor: 'pointer' }}>🔍</button>
        </div>
        <div style={{ display: 'flex', gap: '20px', color: '#fff', alignItems: 'center' }}>
          <span style={{ cursor: 'pointer', fontWeight: currentTab === 'sections' ? 'bold' : 'normal', textDecoration: currentTab === 'sections' ? 'underline' : 'none' }} onClick={() => setCurrentTab('sections')}>Sections</span>
          <span style={{ cursor: 'pointer', fontWeight: currentTab === 'books' ? 'bold' : 'normal', textDecoration: currentTab === 'books' ? 'underline' : 'none' }} onClick={() => setCurrentTab('books')}>Books</span>
          <span style={{ cursor: 'pointer' }} onClick={() => { localStorage.clear(); navigate('/login'); }}>Logout</span>
        </div>
      </div>

      {/* Main Dynamically Rendered Content Area */}
      <div style={{ backgroundColor: '#b5b5b5', margin: '40px auto', padding: '30px', width: '90%', maxWidth: '1200px', borderRadius: '4px', flex: 1 }}>
        
        {currentTab === 'sections' ? (
          /* SECTIONS VIEW GRID */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
            {sections.map(section => (
              <div key={section.id} style={{ backgroundColor: '#fff', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                <div style={{ backgroundColor: '#e0e0e0', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>📖</div>
                <div style={{ padding: '20px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '22px', color: '#333' }}>{section.name}</h3>
                  <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.5' }}>{section.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* BOOKS VIEW GRID */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '25px' }}>
            {books.map(book => (
              <div key={book.id} style={{ backgroundColor: '#fff', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ backgroundColor: '#ddd', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>📘</div>
                <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '18px', color: '#333' }}>{book.title}</h4>
                    <h5 style={{ margin: '0 0 10px 0', color: '#777', fontWeight: 'normal' }}>By {book.author}</h5>
                    <p style={{ margin: '0 0 15px 0', color: '#555', fontSize: '13px', lineHeight: '1.4' }}>{book.description}</p>
                  </div>
                  <button onClick={() => handleRequestBook(book.id)} style={{ backgroundColor: '#198754', color: '#fff', border: 'none', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                    🚀 Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Structured Footer */}
      <div style={{ backgroundColor: '#333b3d', color: '#a0aab0', padding: '30px 40px', fontSize: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 10px 0' }}>INFORMATION</h4>
            <p style={{ margin: '5px 0', cursor: 'pointer' }} onClick={() => setCurrentTab('sections')}>Sections</p>
            <p style={{ margin: '5px 0', cursor: 'pointer' }} onClick={() => setCurrentTab('books')}>Books</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 10px 0' }}>RESOURCES</h4>
            <p style={{ margin: '5px 0' }}>Java Spring Boot</p>
            <p style={{ margin: '5px 0' }}>React UI Engine</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 10px 0' }}>HELP</h4>
            <p style={{ margin: '5px 0' }}>Register</p>
            <p style={{ margin: '5px 0', cursor: 'pointer' }} onClick={() => navigate('/login')}>Login</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 10px 0' }}>CONTACT US</h4>
            <p style={{ margin: '5px 0' }}>+91 6301516021</p>
            <p style={{ margin: '5px 0' }}>22f3002759@ds.study.iitm.ac.in</p>
          </div>
        </div>
        <center>© All Rights Reserved 2026</center>
      </div>
    </div>
  );
}