import {
  LayoutDashboard,
  Server,
  Activity,
  AlertTriangle,
  BarChart3,
  Settings,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Services", icon: Server, path: "/services" },
    { name: "Monitoring", icon: Activity, path: "/monitoring" },
    { name: "Incidents", icon: AlertTriangle, path: "/incidents" },
    { name: "Analytics", icon: BarChart3, path: "/analytics" },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <h2>PulseOps</h2>
      </div>

      <p className="menu-title">WORKSPACE</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `menu-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `menu-item ${isActive ? "active" : ""}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;