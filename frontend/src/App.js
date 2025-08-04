import React, { useState } from 'react';
import { Users, Building2, MessageSquare, FileImage, Send, Plus, Eye, Edit, Trash2, Upload, ArrowLeft } from 'lucide-react';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [businessProfile, setBusinessProfile] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const backendUrl = process.env.REACT_APP_BACKEND_URL;

  // Navigation component
  const Sidebar = () => (
    <div className="sidebar">
      <div className="logo">
        <Building2 className="logo-icon" />
        <h2>NetworkPro</h2>
      </div>
      <nav className="nav-menu">
        <button 
          className={activeView === 'dashboard' ? 'nav-item active' : 'nav-item'}
          onClick={() => setActiveView('dashboard')}
        >
          <Building2 size={20} />
          <span>Dashboard</span>
        </button>
        <button 
          className={activeView === 'business-profile' ? 'nav-item active' : 'nav-item'}
          onClick={() => setActiveView('business-profile')}
        >
          <Building2 size={20} />
          <span>Business Profile</span>
        </button>
        <button 
          className={activeView === 'buyers' ? 'nav-item active' : 'nav-item'}
          onClick={() => setActiveView('buyers')}
        >
          <Users size={20} />
          <span>Buyers</span>
        </button>
        <button 
          className={activeView === 'messages' ? 'nav-item active' : 'nav-item'}
          onClick={() => setActiveView('messages')}
        >
          <MessageSquare size={20} />
          <span>Messages</span>
        </button>
      </nav>
    </div>
  );

  // Dashboard view
  const Dashboard = () => (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Users />
          </div>
          <div className="stat-content">
            <h3>{buyers.length}</h3>
            <p>Total Buyers</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <MessageSquare />
          </div>
          <div className="stat-content">
            <h3>{messages.length}</h3>
            <p>Messages</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Send />
          </div>
          <div className="stat-content">
            <h3>{messages.filter(m => m.status === 'sent').length}</h3>
            <p>Sent Messages</p>
          </div>
        </div>
      </div>
      
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn primary" onClick={() => setActiveView('buyers')}>
            <Plus size={20} />
            Add New Buyer
          </button>
          <button className="action-btn secondary" onClick={() => setActiveView('messages')}>
            <MessageSquare size={20} />
            Create Message
          </button>
        </div>
      </div>
    </div>
  );

  // Business Profile Form
  const BusinessProfileForm = () => {
    const [formData, setFormData] = useState(businessProfile || {
      company_name: '',
      description: '',
      services: [],
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      website: ''
    });
    const [serviceInput, setServiceInput] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        const url = businessProfile 
          ? `${backendUrl}/api/business-profile/${businessProfile.id}`
          : `${backendUrl}/api/business-profile`;
        
        const method = businessProfile ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
          method: method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const profile = await response.json();
          setBusinessProfile(profile);
          alert('Business profile saved successfully!');
        }
      } catch (error) {
        alert('Error saving profile: ' + error.message);
      }
    };

    const addService = () => {
      if (serviceInput.trim() && !formData.services.includes(serviceInput.trim())) {
        setFormData({
          ...formData,
          services: [...formData.services, serviceInput.trim()]
        });
        setServiceInput('');
      }
    };

    const removeService = (service) => {
      setFormData({
        ...formData,
        services: formData.services.filter(s => s !== service)
      });
    };

    return (
      <div className="form-container">
        <h1>Business Profile</h1>
        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label>Company Name *</label>
            <input
              type="text"
              required
              value={formData.company_name}
              onChange={(e) => setFormData({...formData, company_name: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label>Description *</label>
            <textarea
              required
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label>Services</label>
            <div className="service-input">
              <input
                type="text"
                value={serviceInput}
                onChange={(e) => setServiceInput(e.target.value)}
                placeholder="Add a service"
              />
              <button type="button" onClick={addService}>Add</button>
            </div>
            <div className="services-list">
              {formData.services.map((service, index) => (
                <span key={index} className="service-tag">
                  {service}
                  <button type="button" onClick={() => removeService(service)}>×</button>
                </span>
              ))}
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Contact Person *</label>
              <input
                type="text"
                required
                value={formData.contact_person}
                onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Phone *</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({...formData, website: e.target.value})}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Address *</label>
            <textarea
              required
              rows="3"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>
          
          <button type="submit" className="submit-btn">
            {businessProfile ? 'Update Profile' : 'Create Profile'}
          </button>
        </form>
      </div>
    );
  };

  // Buyers management
  const BuyersView = () => {
    const [showForm, setShowForm] = useState(false);

    const loadBuyers = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/buyers`);
        if (response.ok) {
          const data = await response.json();
          setBuyers(data);
        }
      } catch (error) {
        console.error('Error loading buyers:', error);
      }
    };

    React.useEffect(() => {
      loadBuyers();
    }, []);

    const deleteBuyer = async (buyerId) => {
      if (window.confirm('Are you sure you want to delete this buyer?')) {
        try {
          const response = await fetch(`${backendUrl}/api/buyers/${buyerId}`, {
            method: 'DELETE'
          });
          if (response.ok) {
            setBuyers(buyers.filter(b => b.id !== buyerId));
          }
        } catch (error) {
          alert('Error deleting buyer: ' + error.message);
        }
      }
    };

    if (showForm) {
      return <BuyerForm onBack={() => setShowForm(false)} onSaved={() => {setShowForm(false); loadBuyers();}} />;
    }

    if (selectedBuyer) {
      return <BuyerDetail buyer={selectedBuyer} onBack={() => setSelectedBuyer(null)} onUpdate={loadBuyers} />;
    }

    return (
      <div className="buyers-view">
        <div className="view-header">
          <h1>Buyers</h1>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={20} />
            Add Buyer
          </button>
        </div>
        
        <div className="buyers-grid">
          {buyers.map(buyer => (
            <div key={buyer.id} className="buyer-card">
              <div className="buyer-info">
                <h3>{buyer.name}</h3>
                <p>{buyer.title} at {buyer.company}</p>
                <p className="buyer-email">{buyer.email}</p>
                <div className="buyer-interests">
                  {buyer.interests.slice(0, 3).map((interest, index) => (
                    <span key={index} className="interest-tag">{interest}</span>
                  ))}
                </div>
              </div>
              <div className="buyer-actions">
                <button className="action-btn-small" onClick={() => setSelectedBuyer(buyer)}>
                  <Eye size={16} />
                </button>
                <button className="action-btn-small" onClick={() => deleteBuyer(buyer.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Buyer Form
  const BuyerForm = ({ onBack, onSaved, buyer = null }) => {
    const [formData, setFormData] = useState(buyer || {
      name: '',
      email: '',
      phone: '',
      company: '',
      title: '',
      interests: [],
      notes: ''
    });
    const [interestInput, setInterestInput] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        const url = buyer 
          ? `${backendUrl}/api/buyers/${buyer.id}`
          : `${backendUrl}/api/buyers`;
        
        const method = buyer ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
          method: method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          alert('Buyer saved successfully!');
          onSaved();
        }
      } catch (error) {
        alert('Error saving buyer: ' + error.message);
      }
    };

    const addInterest = () => {
      if (interestInput.trim() && !formData.interests.includes(interestInput.trim())) {
        setFormData({
          ...formData,
          interests: [...formData.interests, interestInput.trim()]
        });
        setInterestInput('');
      }
    };

    const removeInterest = (interest) => {
      setFormData({
        ...formData,
        interests: formData.interests.filter(i => i !== interest)
      });
    };

    return (
      <div className="form-container">
        <div className="view-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
            Back
          </button>
          <h1>{buyer ? 'Edit Buyer' : 'Add New Buyer'}</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="buyer-form">
          <div className="form-row">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Phone *</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Company *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Job Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label>Interests</label>
            <div className="service-input">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                placeholder="Add an interest"
              />
              <button type="button" onClick={addInterest}>Add</button>
            </div>
            <div className="services-list">
              {formData.interests.map((interest, index) => (
                <span key={index} className="service-tag">
                  {interest}
                  <button type="button" onClick={() => removeInterest(interest)}>×</button>
                </span>
              ))}
            </div>
          </div>
          
          <div className="form-group">
            <label>Notes</label>
            <textarea
              rows="4"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </div>
          
          <button type="submit" className="submit-btn">
            {buyer ? 'Update Buyer' : 'Add Buyer'}
          </button>
        </form>
      </div>
    );
  };

  // Buyer Detail View
  const BuyerDetail = ({ buyer, onBack, onUpdate }) => {
    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch(`${backendUrl}/api/buyers/${buyer.id}/business-card`, {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          alert('Business card uploaded successfully!');
          onUpdate();
        }
      } catch (error) {
        alert('Error uploading file: ' + error.message);
      }
      setUploading(false);
    };

    return (
      <div className="buyer-detail">
        <div className="view-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
            Back
          </button>
          <h1>{buyer.name}</h1>
        </div>
        
        <div className="buyer-detail-content">
          <div className="buyer-info-section">
            <h3>Contact Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Email</label>
                <p>{buyer.email}</p>
              </div>
              <div className="info-item">
                <label>Phone</label>
                <p>{buyer.phone}</p>
              </div>
              <div className="info-item">
                <label>Company</label>
                <p>{buyer.company}</p>
              </div>
              <div className="info-item">
                <label>Title</label>
                <p>{buyer.title}</p>
              </div>
            </div>
          </div>
          
          <div className="buyer-interests-section">
            <h3>Interests</h3>
            <div className="interests-list">
              {buyer.interests.map((interest, index) => (
                <span key={index} className="interest-tag">{interest}</span>
              ))}
            </div>
          </div>
          
          {buyer.notes && (
            <div className="buyer-notes-section">
              <h3>Notes</h3>
              <p>{buyer.notes}</p>
            </div>
          )}
          
          <div className="business-card-section">
            <h3>Business Card</h3>
            {buyer.business_card_image ? (
              <div className="business-card-display">
                <img 
                  src={`${backendUrl}/uploads/${buyer.business_card_image}`} 
                  alt="Business Card"
                  className="business-card-image"
                />
              </div>
            ) : (
              <div className="upload-section">
                <p>No business card uploaded</p>
                <label className="upload-btn">
                  <Upload size={20} />
                  Upload Business Card
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>
                {uploading && <p>Uploading...</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Messages View
  const MessagesView = () => {
    const [showForm, setShowForm] = useState(false);

    const loadMessages = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/messages`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        }
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    };

    React.useEffect(() => {
      loadMessages();
    }, []);

    if (showForm) {
      return <MessageForm onBack={() => setShowForm(false)} onSaved={() => {setShowForm(false); loadMessages();}} />;
    }

    if (selectedMessage) {
      return <MessageDetail message={selectedMessage} onBack={() => setSelectedMessage(null)} />;
    }

    return (
      <div className="messages-view">
        <div className="view-header">
          <h1>Introduction Messages</h1>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={20} />
            Create Message
          </button>
        </div>
        
        <div className="messages-list">
          {messages.map(message => (
            <div key={message.id} className="message-card">
              <div className="message-info">
                <h3>{message.subject}</h3>
                <p className="message-preview">{message.message_content.substring(0, 100)}...</p>
                <div className="message-meta">
                  <span className={`status ${message.status}`}>{message.status}</span>
                  <span className="date">{new Date(message.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <button className="view-btn" onClick={() => setSelectedMessage(message)}>
                <Eye size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Message Form
  const MessageForm = ({ onBack, onSaved }) => {
    const [formData, setFormData] = useState({
      buyer_id: '',
      business_id: businessProfile?.id || '',
      subject: '',
      message_content: '',
      send_via: []
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        const response = await fetch(`${backendUrl}/api/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          alert('Message created successfully!');
          onSaved();
        }
      } catch (error) {
        alert('Error creating message: ' + error.message);
      }
    };

    React.useEffect(() => {
      const loadBuyers = async () => {
        try {
          const response = await fetch(`${backendUrl}/api/buyers`);
          if (response.ok) {
            const data = await response.json();
            setBuyers(data);
          }
        } catch (error) {
          console.error('Error loading buyers:', error);
        }
      };
      loadBuyers();
    }, []);

    return (
      <div className="form-container">
        <div className="view-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
            Back
          </button>
          <h1>Create Introduction Message</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="message-form">
          <div className="form-group">
            <label>Select Buyer *</label>
            <select
              required
              value={formData.buyer_id}
              onChange={(e) => setFormData({...formData, buyer_id: e.target.value})}
            >
              <option value="">Choose a buyer</option>
              {buyers.map(buyer => (
                <option key={buyer.id} value={buyer.id}>
                  {buyer.name} ({buyer.company})
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label>Subject *</label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              placeholder="e.g., Introduction from [Your Company]"
            />
          </div>
          
          <div className="form-group">
            <label>Message Content *</label>
            <textarea
              required
              rows="8"
              value={formData.message_content}
              onChange={(e) => setFormData({...formData, message_content: e.target.value})}
              placeholder="Write your introduction message here..."
            />
          </div>
          
          <div className="form-group">
            <label>Send Via</label>
            <div className="checkbox-group">
              <label className="checkbox-item">
                <input
                  type="checkbox"
                  checked={formData.send_via.includes('email')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({...formData, send_via: [...formData.send_via, 'email']});
                    } else {
                      setFormData({...formData, send_via: formData.send_via.filter(v => v !== 'email')});
                    }
                  }}
                />
                Email
              </label>
              <label className="checkbox-item">
                <input
                  type="checkbox"
                  checked={formData.send_via.includes('whatsapp')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({...formData, send_via: [...formData.send_via, 'whatsapp']});
                    } else {
                      setFormData({...formData, send_via: formData.send_via.filter(v => v !== 'whatsapp')});
                    }
                  }}
                />
                WhatsApp
              </label>
            </div>
          </div>
          
          <button type="submit" className="submit-btn">
            Create Message
          </button>
        </form>
      </div>
    );
  };

  // Message Detail
  const MessageDetail = ({ message, onBack }) => {
    const [buyer, setBuyer] = useState(null);

    React.useEffect(() => {
      const loadBuyer = async () => {
        try {
          const response = await fetch(`${backendUrl}/api/buyers/${message.buyer_id}`);
          if (response.ok) {
            const data = await response.json();
            setBuyer(data);
          }
        } catch (error) {
          console.error('Error loading buyer:', error);
        }
      };
      loadBuyer();
    }, [message.buyer_id]);

    const sendMessage = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/messages/${message.id}/send`, {
          method: 'POST'
        });
        
        if (response.ok) {
          alert('Message sent successfully!');
          // Refresh the message status
          window.location.reload();
        }
      } catch (error) {
        alert('Error sending message: ' + error.message);
      }
    };

    return (
      <div className="message-detail">
        <div className="view-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
            Back
          </button>
          <h1>Message Details</h1>
        </div>
        
        <div className="message-content">
          <div className="message-header">
            <div className="message-meta">
              <h2>{message.subject}</h2>
              <div className="meta-row">
                <span className={`status ${message.status}`}>{message.status}</span>
                <span className="date">{new Date(message.created_at).toLocaleDateString()}</span>
              </div>
            </div>
            
            {buyer && (
              <div className="recipient-info">
                <h3>Recipient</h3>
                <p><strong>{buyer.name}</strong></p>
                <p>{buyer.title} at {buyer.company}</p>
                <p>{buyer.email}</p>
              </div>
            )}
          </div>
          
          <div className="message-body">
            <h3>Message</h3>
            <div className="message-text">
              {message.message_content}
            </div>
          </div>
          
          <div className="message-actions">
            {message.send_via.length > 0 && (
              <div className="send-options">
                <h3>Send Options</h3>
                <div className="send-methods">
                  {message.send_via.map(method => (
                    <span key={method} className="send-method">{method}</span>
                  ))}
                </div>
              </div>
            )}
            
            {message.status === 'draft' && (
              <button className="send-btn" onClick={sendMessage}>
                <Send size={20} />
                Send Message
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Load initial data
  React.useEffect(() => {
    const loadBusinessProfile = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/business-profile`);
        if (response.ok) {
          const data = await response.json();
          setBusinessProfile(data);
        }
      } catch (error) {
        console.log('No business profile found');
      }
    };
    loadBusinessProfile();
  }, [backendUrl]);

  // Render based on active view
  const renderContent = () => {
    switch(activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'business-profile':
        return <BusinessProfileForm />;
      case 'buyers':
        return <BuyersView />;
      case 'messages':
        return <MessagesView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <Sidebar />
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;