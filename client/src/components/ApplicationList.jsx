export default function ApplicationList({ applications, onEdit, onDelete }) {
  if (applications.length === 0) {
    return <p className="empty-state">No matching applications. Add one or change your filters.</p>;
  }

  return (
    <ul className="application-list">
      {applications.map((application) => (
        <li key={application._id} className="application-card">
          <div>
            <h3>{application.position}</h3>
            <p className="company">{application.company}</p>
            <span className="status">{application.status}</span>
            {application.location && <p>{application.location}</p>}
            {application.jobUrl && (
              <p><a href={application.jobUrl} target="_blank" rel="noreferrer">View job posting</a></p>
            )}
            {application.appliedAt && <p>Applied: {application.appliedAt.slice(0, 10)}</p>}
            {application.resumeVersion && <p>Resume: {application.resumeVersion}</p>}
            {application.notes && <p>{application.notes}</p>}
          </div>
          <div className="card-actions">
            <button type="button" className="secondary" onClick={() => onEdit(application)}>Edit</button>
            <button type="button" className="danger" onClick={() => { if (window.confirm("Delete this application?")) onDelete(application._id); }}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
