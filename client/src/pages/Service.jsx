import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Pencil, Trash2, Server } from "lucide-react";
import ServiceModal from "../components/ServiceModal";
import {
  getServices,
  addService,
  updateService,
  deleteService,
} from "../api/serviceApi";

const formatService = (service) => ({
  id: service._id,
  name: service.serviceName,
  url: service.serviceUrl,
  environment: service.environment,
  description: service.description || "",
  status: service.status,
});

const Services = () => {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editService, setEditService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Used by event handlers to refresh data after add/edit/delete
  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getServices();
      setServices(data.map(formatService));
    } catch (err) {
      console.error("Error fetching services:", err);
      setError("Unable to load services. Please check your backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch on mount (no synchronous setState before await)
  useEffect(() => {
    let ignore = false;

    const loadInitialServices = async () => {
      try {
        const data = await getServices();
        if (!ignore) {
          setServices(data.map(formatService));
          setError("");
        }
      } catch (err) {
        console.error("Error fetching services:", err);
        if (!ignore) {
          setError("Unable to load services. Please check your backend.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialServices();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSave = async (formData) => {
    try {
      setSaving(true);

      const serviceData = {
        serviceName: formData.name,
        serviceUrl: formData.url,
        environment: formData.environment,
        description: formData.description,
        status: formData.status || editService?.status || "Active",
      };

      if (editService) {
        await updateService(editService.id, serviceData);
      } else {
        await addService(serviceData);
      }

      await fetchServices();
      setIsModalOpen(false);
      setEditService(null);
    } catch (err) {
      console.error("Error saving service:", err);
      alert(err.response?.data?.message || "Unable to save service. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (service) => {
    setEditService(service);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;

    try {
      await deleteService(id);
      await fetchServices();
    } catch (err) {
      console.error("Error deleting service:", err);
      alert(err.response?.data?.message || "Unable to delete service. Please try again.");
    }
  };

  const filteredServices = services.filter((service) =>
    `${service.name} ${service.url} ${service.environment}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="services-page">
      <div className="welcome">
        <div>
          <h1>Services</h1>
          <p>Manage and monitor your infrastructure services.</p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setEditService(null);
            setIsModalOpen(true);
          }}
          disabled={saving}
        >
          <Plus size={17} /> Add Service
        </button>
      </div>

      <div className="services-summary">
        <div className="panel">
          <Server size={23} />
          <p>Total Services</p>
          <h2>{services.length}</h2>
        </div>

        <div className="panel">
          <p>Active</p>
          <h2>{services.filter((s) => s.status === "Active").length}</h2>
        </div>

        <div className="panel">
          <p>Inactive</p>
          <h2>{services.filter((s) => s.status === "Inactive").length}</h2>
        </div>
      </div>

      <div className="panel services-panel">
        <div className="panel-heading">
          <div>
            <h3>All Services</h3>
            <p>View and manage registered services.</p>
          </div>

          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>URL</th>
                <th>Environment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading services...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5">{error}</td>
                </tr>
              ) : filteredServices.length > 0 ? (
                filteredServices.map((service) => (
                  <tr key={service.id}>
                    <td>{service.name}</td>
                    <td>{service.url}</td>
                    <td>{service.environment}</td>
                    <td>
                      <span className={`status ${service.status.toLowerCase()}`}>
                        {service.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="action-btn"
                        onClick={() => handleEdit(service)}
                        title="Edit"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="action-btn delete-action"
                        onClick={() => handleDelete(service.id)}
                        title="Delete"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No services found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ServiceModal
        key={editService?.id || "new"}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditService(null);
        }}
        onSave={handleSave}
        editService={editService}
        saving={saving}
      />
    </div>
  );
};

export default Services;
