import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Users, 
  Briefcase, 
  FileText, 
  Inbox as InboxIcon, 
  Plus,
  LayoutDashboard,
  CheckSquare,
  Edit,
  ChevronDown,
  ChevronRight,
  X,
  Download,
  Trash2,
  Calendar as CalendarIcon,
  Video,
  Clock
} from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [todos, setTodos] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [inboxContent, setInboxContent] = useState('');

  useEffect(() => {
    fetchClients();
    fetchProjects();
    fetchInvoices();
    fetchTodos();
    fetchMeetings();
    fetchInbox();
  }, []);

  const fetchClients = () => axios.get(`${API_BASE}/clients`).then(res => setClients(res.data));
  const fetchProjects = () => axios.get(`${API_BASE}/projects`).then(res => setProjects(res.data));
  const fetchInvoices = () => axios.get(`${API_BASE}/invoices`).then(res => setInvoices(res.data));
  const fetchTodos = () => axios.get(`${API_BASE}/todos`).then(res => setTodos(res.data));
  const fetchMeetings = () => axios.get(`${API_BASE}/meetings`).then(res => setMeetings(res.data));
  const fetchInbox = () => axios.get(`${API_BASE}/inbox`).then(res => setInboxContent(res.data.content));

  const saveInbox = (content) => {
    setInboxContent(content);
    axios.post(`${API_BASE}/inbox`, { content });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard clients={clients} projects={projects} invoices={invoices} todos={todos} />;
      case 'clients': return <Clients clients={clients} onRefresh={fetchClients} />;
      case 'projects': return <Projects projects={projects} clients={clients} todos={todos} meetings={meetings} onRefresh={() => { fetchProjects(); fetchTodos(); fetchMeetings(); }} />;
      case 'invoices': return <Invoices invoices={invoices} projects={projects} onRefresh={fetchInvoices} />;
      case 'calendar': return <CalendarView todos={todos} meetings={meetings} />;
      case 'inbox': return <Inbox content={inboxContent} onSave={saveInbox} />;
      default: return null;
    }
  };

  return (
    <div className="app-container">
      <nav className="sidebar">
        <div className="logo">Astrium</div>
        <div className="nav-links">
          <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button className={`nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')}>
            <Users size={20} /> Clients
          </button>
          <button className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>
            <Briefcase size={20} /> Projects
          </button>
          <button className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`} onClick={() => setActiveTab('calendar')}>
            <CalendarIcon size={20} /> Calendar
          </button>
          <button className={`nav-item ${activeTab === 'invoices' ? 'active' : ''}`} onClick={() => setActiveTab('invoices')}>
            <FileText size={20} /> Invoices
          </button>
          <button className={`nav-item ${activeTab === 'inbox' ? 'active' : ''}`} onClick={() => setActiveTab('inbox')}>
            <InboxIcon size={20} /> Inbox
          </button>
        </div>
      </nav>
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

// Pages
const Dashboard = ({ clients, projects, invoices, todos }) => (
  <div>
    <h1>Dashboard</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3>Total Clients</h3>
        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{clients.length}</p>
      </div>
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3>Active Projects</h3>
        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{projects.length}</p>
      </div>
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3>Pending Tasks</h3>
        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{todos.filter(t => t.status === 'pending').length}</p>
      </div>
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3>Total Invoiced</h3>
        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>
          R{invoices.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}
        </p>
      </div>
    </div>
  </div>
);

const Clients = ({ clients, onRefresh }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post(`${API_BASE}/clients`, { name, email, company }).then(() => {
      setName(''); setEmail(''); setCompany('');
      onRefresh();
    });
  };

  return (
    <div>
      <h1>Clients</h1>
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Add New Client</h3>
        <form onSubmit={handleSubmit} className="form-grid with-button">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Name</label>
            <input placeholder="Client Name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Email</label>
            <input placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Company</label>
            <input placeholder="Company Name" value={company} onChange={e => setCompany(e.target.value)} />
          </div>
          <button type="submit" className="primary" style={{ height: '42px' }}>Add Client</button>
        </form>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Company</th></tr>
          </thead>
          <tbody>
            {clients.map(c => (
              <tr key={c.id}><td>{c.name}</td><td>{c.email}</td><td>{c.company}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Projects = ({ projects, clients, todos, meetings, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [expandedProjectId, setExpandedProjectId] = useState(null);

  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('active');

  // Task form state
  const [newTask, setNewTask] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  // Meeting form state
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingDuration, setMeetingDuration] = useState('');
  const [meetingParticipants, setMeetingParticipants] = useState('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [isMeetingFormOpen, setIsMeetingFormOpen] = useState(false);

  const openModal = (project = null) => {
    if (project) {
      setEditingProject(project);
      setName(project.name);
      setClientId(project.clientId);
      setDescription(project.description);
      setStatus(project.status);
    } else {
      setEditingProject(null);
      setName('');
      setClientId('');
      setDescription('');
      setStatus('active');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { name, clientId, description, status };
    const promise = editingProject 
      ? axios.put(`${API_BASE}/projects/${editingProject.id}`, data)
      : axios.post(`${API_BASE}/projects`, data);

    promise.then(() => {
      setIsModalOpen(false);
      onRefresh();
    });
  };

  const handleAddTask = (e, projectId) => {
    e.preventDefault();
    axios.post(`${API_BASE}/todos`, { 
      projectId, 
      task: newTask, 
      description: newTaskDesc 
    }).then(() => {
      setNewTask('');
      setNewTaskDesc('');
      onRefresh();
    });
  };

  const handleAddMeeting = (e, projectId) => {
    e.preventDefault();
    axios.post(`${API_BASE}/meetings`, {
      projectId,
      title: meetingTitle,
      date: meetingDate,
      duration: meetingDuration,
      participants: meetingParticipants,
      notes: meetingNotes
    }).then(() => {
      setMeetingTitle(''); setMeetingDate(''); setMeetingDuration(''); setMeetingParticipants(''); setMeetingNotes('');
      setIsMeetingFormOpen(false);
      onRefresh();
    });
  };

  const toggleTodo = (id, currentStatus) => {
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    axios.patch(`${API_BASE}/todos/${id}`, { status: newStatus }).then(() => onRefresh());
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Projects</h1>
        <button className="primary" onClick={() => openModal()}>
          <Plus size={20} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
          New Project
        </button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th style={{ width: '40px' }}></th>
              <th>Name</th>
              <th>Client</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <React.Fragment key={p.id}>
                <tr className="project-row" onClick={() => setExpandedProjectId(expandedProjectId === p.id ? null : p.id)}>
                  <td>{expandedProjectId === p.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}</td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>{p.clientName}</td>
                  <td>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '999px', 
                      fontSize: '0.75rem',
                      background: p.status === 'active' ? '#dcfce7' : '#f1f5f9',
                      color: p.status === 'active' ? '#166534' : '#64748b'
                    }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="nav-item" onClick={(e) => { e.stopPropagation(); openModal(p); }}>
                      <Edit size={16} />
                    </button>
                  </td>
                </tr>
                {expandedProjectId === p.id && (
                  <tr>
                    <td colSpan={5} className="tasks-inline">
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        {/* Tasks Column */}
                        <div>
                          <div style={{ marginBottom: '1rem', fontWeight: 700 }}>Project Tasks</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            {todos.filter(t => t.projectId === p.id).map(t => (
                              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: t.status === 'completed' ? 0.6 : 1 }}>
                                <input 
                                  type="checkbox" 
                                  checked={t.status === 'completed'} 
                                  onChange={() => toggleTodo(t.id, t.status)}
                                />
                                <span style={{ textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}>
                                  {t.task} <small style={{ color: '#64748b', marginLeft: '0.5rem' }}>{t.description}</small>
                                </span>
                              </div>
                            ))}
                          </div>
                          <form onSubmit={(e) => handleAddTask(e, p.id)} style={{ display: 'flex', gap: '0.5rem' }}>
                            <input 
                              placeholder="New task..." 
                              value={newTask} 
                              onChange={e => setNewTask(e.target.value)} 
                              required 
                            />
                            <button type="submit" className="primary"><Plus size={16} /></button>
                          </form>
                        </div>

                        {/* Meetings Column */}
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ fontWeight: 700 }}>Meetings & Minutes</div>
                            <button onClick={() => setIsMeetingFormOpen(!isMeetingFormOpen)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                              {isMeetingFormOpen ? 'Cancel' : '+ Record Meeting'}
                            </button>
                          </div>

                          {isMeetingFormOpen && (
                            <form onSubmit={(e) => handleAddMeeting(e, p.id)} style={{ background: 'white', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)', marginBottom: '1rem' }}>
                              <input placeholder="Meeting Title" value={meetingTitle} onChange={e => setMeetingTitle(e.target.value)} required style={{ marginBottom: '0.5rem' }} />
                              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <input type="date" value={meetingDate} onChange={e => setMeetingDate(e.target.value)} required />
                                <input placeholder="Duration (e.g. 1h)" value={meetingDuration} onChange={e => setMeetingDuration(e.target.value)} />
                              </div>
                              <input placeholder="Participants" value={meetingParticipants} onChange={e => setMeetingParticipants(e.target.value)} style={{ marginBottom: '0.5rem' }} />
                              <textarea placeholder="Meeting Notes (Markdown)" value={meetingNotes} onChange={e => setMeetingNotes(e.target.value)} rows={3} style={{ marginBottom: '0.5rem' }} />
                              <button type="submit" className="primary" style={{ width: '100%' }}>Save Meeting</button>
                            </form>
                          )}

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {meetings.filter(m => m.projectId === p.id).map(m => (
                              <div key={m.id} style={{ background: 'white', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
                                <div style={{ fontWeight: 600 }}>{m.title}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', gap: '1rem', margin: '0.25rem 0' }}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CalendarIcon size={12} /> {m.date}</span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={12} /> {m.duration}</span>
                                </div>
                                <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.notes}</ReactMarkdown>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <h2>{editingProject ? 'Edit Project' : 'New Project'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Project Name</label>
                <input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Client</label>
                <select value={clientId} onChange={e => setClientId(e.target.value)} required>
                  <option value="">Select Client</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="on-hold">On Hold</option>
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} />
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="primary">{editingProject ? 'Save Changes' : 'Create Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const CalendarView = ({ todos, meetings }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const getEventsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const dayTasks = todos.filter(t => t.endDate === dateStr || t.startDate === dateStr);
    const dayMeetings = meetings.filter(m => m.date === dateStr);
    return [...dayTasks.map(t => ({ ...t, type: 'task' })), ...dayMeetings.map(m => ({ ...m, type: 'meeting' }))];
  };

  const activeEvents = getEventsForDate(selectedDate);

  return (
    <div>
      <h1>Calendar</h1>
      <div className="calendar-container">
        <div>
          <Calendar 
            onChange={setSelectedDate} 
            value={selectedDate}
            tileContent={({ date, view }) => {
              if (view === 'month') {
                const events = getEventsForDate(date);
                if (events.length > 0) return <div style={{ height: '6px', width: '6px', background: 'var(--primary)', borderRadius: '50%', margin: '2px auto' }} />;
              }
            }}
          />
        </div>
        <div className="calendar-details">
          <h3>Events for {selectedDate.toDateString()}</h3>
          <div style={{ marginTop: '1.5rem' }}>
            {activeEvents.length === 0 && <p style={{ color: '#64748b' }}>No tasks or meetings scheduled for this day.</p>}
            {activeEvents.map((event, idx) => (
              <div key={idx} className={`event-card ${event.type}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: event.type === 'meeting' ? '#8b5cf6' : '#10b981' }}>
                    {event.type.toUpperCase()}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{event.projectName}</span>
                </div>
                <div style={{ fontWeight: 600 }}>{event.type === 'meeting' ? event.title : event.task}</div>
                {event.type === 'meeting' && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Duration: {event.duration} | Participants: {event.participants}</div>}
                {event.description && <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>{event.description}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Invoices = ({ invoices, projects, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [projectId, setProjectId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [taxRate, setTaxRate] = useState(15);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('draft');
  const [items, setItems] = useState([{ description: '', quantity: 1, unitPrice: 0, total: 0 }]);

  const openModal = (inv = null) => {
    if (inv) {
      setEditingInvoice(inv);
      setProjectId(inv.projectId);
      setDueDate(inv.dueDate || '');
      setTaxRate(inv.taxRate);
      setNotes(inv.notes || '');
      setStatus(inv.status);
      setItems(inv.items.length > 0 ? inv.items : [{ description: '', quantity: 1, unitPrice: 0, total: 0 }]);
    } else {
      setEditingInvoice(null);
      setProjectId('');
      setDueDate('');
      setTaxRate(15);
      setNotes('');
      setStatus('draft');
      setItems([{ description: '', quantity: 1, unitPrice: 0, total: 0 }]);
    }
    setIsModalOpen(true);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0, total: 0 }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
    }
    setItems(newItems);
  };

  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { 
      projectId, 
      dueDate, 
      taxRate, 
      notes, 
      items,
      amount: subtotal,
      status
    };

    const promise = editingInvoice
      ? axios.put(`${API_BASE}/invoices/${editingInvoice.id}`, data)
      : axios.post(`${API_BASE}/invoices`, data);

    promise.then(() => {
      setIsModalOpen(false);
      onRefresh();
    });
  };

  const updateStatus = (id, newStatus) => {
    const data = { status: newStatus };
    if (newStatus === 'sent') data.sentAt = new Date().toISOString().split('T')[0];
    if (newStatus === 'paid') data.paidAt = new Date().toISOString().split('T')[0];
    
    axios.put(`${API_BASE}/invoices/${id}`, data).then(() => onRefresh());
  };

  const downloadPdf = (id) => {
    window.open(`${API_BASE}/invoices/${id}/pdf`, '_blank');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Invoices</h1>
        <button className="primary" onClick={() => openModal()}>
          <Plus size={20} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
          Create Invoice
        </button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Client / Project</th>
              <th>Amount</th>
              <th>Due Date</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(i => (
              <tr key={i.id}>
                <td>INV-{i.id}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{i.clientName}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{i.projectName}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>R {i.amount.toLocaleString()}</div>
                </td>
                <td>{i.dueDate || 'N/A'}</td>
                <td>
                  <select 
                    value={i.status} 
                    onChange={(e) => updateStatus(i.id, e.target.value)}
                    style={{ 
                      padding: '0.25rem', 
                      fontSize: '0.75rem', 
                      borderRadius: '4px',
                      background: i.status === 'paid' ? '#dcfce7' : (i.status === 'sent' ? '#eff6ff' : '#f1f5f9')
                    }}
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="nav-item" onClick={() => openModal(i)} title="Edit Invoice" style={{ marginRight: '0.5rem' }}>
                    <Edit size={18} />
                  </button>
                  <button className="nav-item" onClick={() => downloadPdf(i.id)} title="Download PDF">
                    <Download size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '900px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <h2>{editingInvoice ? `Edit Invoice INV-${editingInvoice.id}` : 'Create New Invoice'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X /></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid" style={{ marginBottom: '2rem' }}>
                <div className="form-group">
                  <label>Project</label>
                  <select value={projectId} onChange={e => setProjectId(e.target.value)} required>
                    <option value="">Select Project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name} ({p.clientName})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1rem', fontWeight: 700 }}>Line Items</div>
              <div style={{ marginBottom: '1.5rem' }}>
                {items.map((item, index) => (
                  <div key={index} className="line-item-row">
                    <input 
                      placeholder="Description" 
                      value={item.description} 
                      onChange={e => updateItem(index, 'description', e.target.value)} 
                      required 
                    />
                    <input 
                      type="number" 
                      placeholder="Qty" 
                      value={item.quantity} 
                      onChange={e => updateItem(index, 'quantity', parseFloat(e.target.value))} 
                      required 
                    />
                    <input 
                      type="number" 
                      placeholder="Price" 
                      value={item.unitPrice} 
                      onChange={e => updateItem(index, 'unitPrice', parseFloat(e.target.value))} 
                      required 
                    />
                    <div style={{ padding: '0.625rem', background: '#f8fafc', borderRadius: '0.5rem', textAlign: 'right', fontWeight: 600 }}>
                      R {item.total.toLocaleString()}
                    </div>
                    <button type="button" onClick={() => removeItem(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <button type="button" className="secondary" onClick={addItem} style={{ width: '100%', marginTop: '0.5rem' }}>
                  <Plus size={16} style={{ marginRight: '0.5rem' }} /> Add Item
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '0.75rem' }}>
                <div style={{ textAlign: 'right', color: '#64748b' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1.25rem' }}>Total Due</div>
                  <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>* Not registered for VAT</div>
                </div>
                <div style={{ textAlign: 'right', fontWeight: 600 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>R {grandTotal.toLocaleString()}</div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="primary">{editingInvoice ? 'Update Invoice' : 'Create Invoice'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const Inbox = ({ content, onSave }) => {
  const [view, setView] = useState('edit'); // 'edit' or 'preview'

  return (
    <div>
      <div className="inbox-header">
        <h1>Inbox</h1>
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${view === 'edit' ? 'active' : ''}`}
            onClick={() => setView('edit')}
          >
            Editor
          </button>
          <button 
            className={`toggle-btn ${view === 'preview' ? 'active' : ''}`}
            onClick={() => setView('preview')}
          >
            Preview
          </button>
        </div>
      </div>
      
      <div className="inbox-container">
        {view === 'edit' ? (
          <div className="editor">
            <textarea 
              value={content} 
              onChange={(e) => onSave(e.target.value)}
              placeholder="Write markdown here..."
              autoFocus
            />
          </div>
        ) : (
          <div className="preview markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
