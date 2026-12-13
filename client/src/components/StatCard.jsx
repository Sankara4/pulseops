const StatCard = ({ title, value, change, icon: Icon, color }) => {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div>
          <p>{title}</p>
          <h2>{value}</h2>
        </div>

        <div className={`stat-icon ${color}`}>
          <Icon size={23} />
        </div>
      </div>

      <div className="stat-change">
        <span>{change}</span>
        <small> compared to last month</small>
      </div>
    </div>
  );
};

export default StatCard;