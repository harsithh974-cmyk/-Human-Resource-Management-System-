function DocumentCard({ name }) {
  return (
    <div className="document-card">

      <div className="document-icon">
        📄
      </div>

      <div>
        <strong>{name}</strong>
        <p>Available</p>
      </div>

      <button>
        View
      </button>

    </div>
  );
}

export default DocumentCard;