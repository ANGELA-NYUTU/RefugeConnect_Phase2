import { useState } from "react";

const EMPTY = {
  application_type: "",
  office_location: "",
  preferred_date: "",
  preferred_time: "",
  phone_number: "",
};

function ApplicationForm({ types, initialValues, onSubmit, onCancel, submitLabel = "Submit Application" }) {
  const [form, setForm] = useState({ ...EMPTY, ...(initialValues || {}) });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(form);
      if (!initialValues) setForm(EMPTY);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="application-form">
      <table>
        <tbody>
          <tr>
            <td><label>Application Type:</label></td>
            <td>
              <select name="application_type" value={form.application_type} onChange={handleChange} required>
                <option value="">Select an option</option>
                {types.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </td>
          </tr>
          <tr>
            <td><label>Office Location:</label></td>
            <td>
              <input type="text" name="office_location" value={form.office_location} onChange={handleChange} required />
            </td>
          </tr>
          <tr>
            <td><label>Preferred Date:</label></td>
            <td>
              <input type="date" name="preferred_date" value={form.preferred_date || ""} onChange={handleChange} />
            </td>
          </tr>
          <tr>
            <td><label>Preferred Time:</label></td>
            <td>
              <input type="time" name="preferred_time" value={form.preferred_time || ""} onChange={handleChange} />
            </td>
          </tr>
          <tr>
            <td><label>Phone Number:</label></td>
            <td>
              <input type="tel" name="phone_number" value={form.phone_number || ""} onChange={handleChange} />
            </td>
          </tr>
        </tbody>
      </table>

      <div className="submit-container">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ApplicationForm;
