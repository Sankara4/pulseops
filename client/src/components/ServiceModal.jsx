import { useState } from "react";
import { X } from "lucide-react";

const ServiceModal = ({ isOpen, onClose, onSave, editService, saving = false }) => {
  const [formData, setFormData] = useState({
    name: editService?.name || "",
    url: editService?.url || "",
    environment: editService?.environment || "Production",
    description: editService?.description || "",
    status: editService?.status || "Active",
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.url.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    await onSave(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="service-modal">
        <div className="modal-header">
          <h2>{editService ? "Edit Service" : "Add New Service"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="close-btn"
            disabled={saving}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Service Name *</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Example: Payment API"
            required
          />

          <label>Service URL *</label>
          <input
            name="url"
            type="url"
            value={formData.url}
            onChange={handleChange}
            placeholder="https://example.com"
            required
          />

          <label>Environment</label>
          <select
            name="environment"
            value={formData.environment}
            onChange={handleChange}
          >
            <option>Production</option>
            <option>Development</option>
            <option>Staging</option>
          </select>

          {editService && (
            <>
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </>
          )}

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your service..."
            rows="3"
          />

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? "Saving..." : editService ? "Update Service" : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceModal;
