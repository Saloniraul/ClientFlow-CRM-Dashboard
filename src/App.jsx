import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [darkMode, setDarkMode] = useState(false);

  const [leads, setLeads] = useState([
    {
      id: 1,
      name: "Riya Sharma",
      company: "TechNova",
      email: "riya@technova.com",
      phone: "9876543210",
      status: "New",
      priority: "High",
      source: "Website",
      followUp: "2026-05-15",
      dealValue: 25000,
      leadScore: 92,
      tag: "High Value",
      notes: "Interested in CRM demo",
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: "Aman Verma",
      company: "MarketPro",
      email: "aman@marketpro.com",
      phone: "9123456780",
      status: "Contacted",
      priority: "Medium",
      source: "LinkedIn",
      followUp: "2026-05-18",
      dealValue: 15000,
      leadScore: 74,
      tag: "Negotiation",
      notes: "Asked for pricing",
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      name: "Sneha Patil",
      company: "GrowthEdge",
      email: "sneha@growthedge.com",
      phone: "9988776655",
      status: "Converted",
      priority: "High",
      source: "Referral",
      followUp: "2026-05-12",
      dealValue: 45000,
      leadScore: 98,
      tag: "Urgent",
      notes: "Converted successfully",
      createdAt: new Date().toISOString()
    }
  ]);

  const [activities, setActivities] = useState([
    {
      id: 1,
      text: "Riya Sharma added as a new lead",
      time: new Date().toLocaleString()
    },
    {
      id: 2,
      text: "Aman Verma moved to contacted stage",
      time: new Date().toLocaleString()
    },
    {
      id: 3,
      text: "Sneha Patil converted successfully",
      time: new Date().toLocaleString()
    }
  ]);

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    status: "New",
    priority: "Medium",
    source: "Website",
    followUp: "",
    dealValue: "",
    leadScore: "",
    tag: "Demo Required",
    notes: ""
  });

  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  useEffect(() => {
    localStorage.setItem("clientflow_leads", JSON.stringify(leads));
    localStorage.setItem("clientflow_activities", JSON.stringify(activities));
  }, [leads, activities]);

  const statuses = ["New", "Contacted", "Follow-up", "Converted", "Lost"];

  function addActivity(text) {
    setActivities([
      {
        id: Date.now(),
        text,
        time: new Date().toLocaleString()
      },
      ...activities
    ]);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function addLead(e) {
    e.preventDefault();

    if (!form.name || !form.company || !form.email || !form.phone) {
      alert("Please fill name, company, email and phone");
      return;
    }

    if (editId) {
      setLeads(
        leads.map((lead) =>
          lead.id === editId
            ? { ...form, id: editId, createdAt: lead.createdAt }
            : lead
        )
      );
      addActivity(`Updated lead: ${form.name}`);
      setEditId(null);
    } else {
      setLeads([
        {
          ...form,
          id: Date.now(),
          createdAt: new Date().toISOString()
        },
        ...leads
      ]);
      addActivity(`Added new lead: ${form.name}`);
    }

    setForm({
      name: "",
      company: "",
      email: "",
      phone: "",
      status: "New",
      priority: "Medium",
      source: "Website",
      followUp: "",
      dealValue: "",
      leadScore: "",
      tag: "Demo Required",
      notes: ""
    });
  }

  function editLead(lead) {
    setForm(lead);
    setEditId(lead.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteLead(id) {
    const lead = leads.find((item) => item.id === id);

    if (window.confirm("Delete this lead?")) {
      setLeads(leads.filter((item) => item.id !== id));
      addActivity(`Deleted lead: ${lead?.name}`);
    }
  }

  function updateStatus(id, status) {
    const lead = leads.find((item) => item.id === id);

    setLeads(
      leads.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    addActivity(`${lead?.name} moved to ${status}`);
  }

  function clearAll() {
    if (window.confirm("Clear all CRM data?")) {
      setLeads([]);
      setActivities([]);
    }
  }

  function exportCSV() {
    if (leads.length === 0) {
      alert("No leads to export");
      return;
    }

    let csv =
      "Name,Company,Email,Phone,Status,Priority,Source,Follow Up,Deal Value,Lead Score,Tag,Notes\n";

    leads.forEach((lead) => {
      csv += `${lead.name},${lead.company},${lead.email},${lead.phone},${lead.status},${lead.priority},${lead.source},${lead.followUp},${lead.dealValue},${lead.leadScore},${lead.tag},${lead.notes}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "clientflow_leads.csv";
    link.click();
  }

  function isOverdue(date) {
    if (!date) return false;
    return new Date(date) < new Date().setHours(0, 0, 0, 0);
  }

  let filteredLeads = leads.filter((lead) => {
    const text = `${lead.name} ${lead.company} ${lead.email} ${lead.phone} ${lead.source} ${lead.tag}`.toLowerCase();

    return (
      text.includes(search.toLowerCase()) &&
      (statusFilter === "All" || lead.status === statusFilter)
    );
  });

  filteredLeads = [...filteredLeads].sort((a, b) => {
    if (sortBy === "Deal Value") {
      return Number(b.dealValue || 0) - Number(a.dealValue || 0);
    }

    if (sortBy === "Lead Score") {
      return Number(b.leadScore || 0) - Number(a.leadScore || 0);
    }

    if (sortBy === "Follow Up") {
      return (
        new Date(a.followUp || "9999-12-31") -
        new Date(b.followUp || "9999-12-31")
      );
    }

    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  const totalRevenue = leads.reduce(
    (sum, lead) => sum + Number(lead.dealValue || 0),
    0
  );

  const converted = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const overdue = leads.filter((lead) =>
    isOverdue(lead.followUp)
  ).length;

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <aside className="sidebar">
        <h2>ClientFlow</h2>
        <p>Smart CRM Dashboard</p>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#add">Add Lead</a>
          <a href="#leads">Leads</a>
          <a href="#pipeline">Pipeline</a>
          <a href="#activity">Activity</a>
        </nav>

        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </aside>

      <main className="main">
        <section className="hero" id="dashboard">
          <div>
            <h1>ClientFlow CRM Dashboard</h1>
            <p>Manage leads, follow-ups, revenue and pipeline in one place.</p>
          </div>

          <button onClick={exportCSV}>Export CSV</button>
        </section>

        <section className="stats">
          <div className="stat-card">
            <h3>{leads.length}</h3>
            <p>Total Leads</p>
          </div>

          <div className="stat-card">
            <h3>{converted}</h3>
            <p>Converted</p>
          </div>

          <div className="stat-card">
            <h3>₹{totalRevenue}</h3>
            <p>Potential Revenue</p>
          </div>

          <div className="stat-card">
            <h3>{overdue}</h3>
            <p>Overdue Follow-ups</p>
          </div>
        </section>

        <section className="form-card" id="add">
          <h2>{editId ? "Update Lead" : "Add New Lead"}</h2>

          <form onSubmit={addLead}>
            <input name="name" placeholder="Client Name" value={form.name} onChange={handleChange} />
            <input name="company" placeholder="Company" value={form.company} onChange={handleChange} />
            <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />

            <select name="status" value={form.status} onChange={handleChange}>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <select name="priority" value={form.priority} onChange={handleChange}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

            <select name="source" value={form.source} onChange={handleChange}>
              <option>Website</option>
              <option>LinkedIn</option>
              <option>Referral</option>
              <option>Email Campaign</option>
              <option>Cold Call</option>
            </select>

            <select name="tag" value={form.tag} onChange={handleChange}>
              <option>Demo Required</option>
              <option>High Value</option>
              <option>Urgent</option>
              <option>Negotiation</option>
            </select>

            <input type="date" name="followUp" value={form.followUp} onChange={handleChange} />
            <input type="number" name="dealValue" placeholder="Deal Value ₹" value={form.dealValue} onChange={handleChange} />
            <input type="number" name="leadScore" placeholder="Lead Score 0-100" value={form.leadScore} onChange={handleChange} />
            <input name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />

            <button type="submit">
              {editId ? "Update Lead" : "Add Lead"}
            </button>
          </form>
        </section>

        <section className="form-card" id="leads">
          <h2>Lead Management</h2>

          <div className="filters">
            <input
              placeholder="Search lead, company, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All</option>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option>Newest</option>
              <option>Deal Value</option>
              <option>Lead Score</option>
              <option>Follow Up</option>
            </select>

            <button className="danger" onClick={clearAll}>
              Clear All
            </button>
          </div>
        </section>

        <section className="pipeline">
          <h2>Leads</h2>

          <div className="lead-grid">
            {filteredLeads.length === 0 ? (
              <p>No leads found.</p>
            ) : (
              filteredLeads.map((lead) => (
                <div className="lead-card" key={lead.id}>
                  <div className="lead-top">
                    <h3>{lead.name}</h3>
                    <span className={`priority ${lead.priority.toLowerCase()}`}>
                      {lead.priority}
                    </span>
                  </div>

                  <p><b>Company:</b> {lead.company}</p>
                  <p><b>Email:</b> {lead.email}</p>
                  <p><b>Phone:</b> {lead.phone}</p>
                  <p><b>Status:</b> {lead.status}</p>
                  <p><b>Source:</b> {lead.source}</p>
                  <p><b>Deal:</b> ₹{lead.dealValue || 0}</p>
                  <p><b>Score:</b> {lead.leadScore || 0}/100</p>
                  <p><b>Tag:</b> {lead.tag}</p>
                  <p className={isOverdue(lead.followUp) ? "overdue" : ""}>
                    <b>Follow-up:</b> {lead.followUp || "Not Scheduled"}
                  </p>
                  <p><b>Notes:</b> {lead.notes || "No notes"}</p>

                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead.id, e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>

                  <div className="actions">
                    <button onClick={() => editLead(lead)}>Edit</button>
                    <button className="danger" onClick={() => deleteLead(lead.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="pipeline" id="pipeline">
          <h2>Lead Pipeline Board</h2>

          <div className="lead-grid">
            {statuses.map((status) => (
              <div className="lead-card" key={status}>
                <h3>{status}</h3>

                {leads
                  .filter((lead) => lead.status === status)
                  .map((lead) => (
                    <div className="activity-item" key={lead.id}>
                      <b>{lead.name}</b>
                      <p>{lead.company}</p>
                      <p>₹{lead.dealValue || 0}</p>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </section>

        <section className="activity" id="activity">
          <h2>Activity Timeline</h2>

          {activities.length === 0 ? (
            <p>No activity yet.</p>
          ) : (
            activities.slice(0, 10).map((activity) => (
              <div className="activity-item" key={activity.id}>
                <b>{activity.text}</b>
                <p>{activity.time}</p>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default App;