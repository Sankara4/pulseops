import { Search, Bell, ChevronDown } from "lucide-react";
import { useLocation } from "react-router-dom";

const routeTitles = {
  "/dashboard": { title: "Dashboard", subtitle: "Monitor your infrastructure in real time." },
  "/services": { title: "Services", subtitle: "Register and configure your monitored endpoints." },
  "/monitoring": { title: "Monitoring", subtitle: "Live health checks and response latency logs." },
  "/incidents": { title: "Incidents", subtitle: "Track, investigate, and resolve service outages." },
  "/analytics": { title: "Analytics", subtitle: "Historical response metrics and incident trends." },
  "/settings": { title: "Settings", subtitle: "Configure intervals, timeouts, and notifications." },
};

const Navbar = () => {
  const { pathname } = useLocation();
  const current = routeTitles[pathname] || routeTitles["/dashboard"];

  return (
    <header className="navbar">
      <div>
        <h2>{current.title}</h2>
        <p>{current.subtitle}</p>
      </div>

      <div className="navbar-right">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search anything..." />
        </div>

        <button className="notification" type="button">
          <Bell size={20} />
          <span></span>
        </button>

        <div className="profile">
          <div className="avatar">AD</div>
          <div>
            <h4>Admin</h4>
            <p>Administrator</p>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
