import React from 'react';

interface ClaimsFilterProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
}

const mockClaims = [
  { id: 1, name: 'Medical Claim #1234', type: 'medical', status: 'Approved', amount: '$1,250' },
  { id: 2, name: 'Dental Claim #1235', type: 'dental', status: 'Pending', amount: '$350' },
  { id: 3, name: 'Vision Claim #1236', type: 'vision', status: 'Approved', amount: '$150' },
  { id: 4, name: 'Prescription Claim #1237', type: 'pharmacy', status: 'Denied', amount: '$85' },
  { id: 5, name: 'Medical Claim #1238', type: 'medical', status: 'Processing', amount: '$2,100' },
];

const ClaimsFilter: React.FC<ClaimsFilterProps> = ({ selectedType, onTypeChange }) => {
  const filteredClaims =
    selectedType === 'all'
      ? mockClaims
      : mockClaims.filter((c) => c.type === selectedType);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '#28a745';
      case 'pending': return '#ffc107';
      case 'processing': return '#17a2b8';
      case 'denied': return '#dc3545';
      default: return '#666';
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ marginRight: '1rem', fontWeight: 'bold' }}>Filter by type:</label>
        <select
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value)}
          style={{
            padding: '0.5rem',
            fontSize: '1rem',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        >
          <option value="all">All Claims</option>
          <option value="medical">Medical</option>
          <option value="dental">Dental</option>
          <option value="vision">Vision</option>
          <option value="pharmacy">Pharmacy</option>
        </select>
      </div>

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
        {filteredClaims.map((claim) => (
          <div
            key={claim.id}
            style={{
              padding: '1rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              background: 'white',
            }}
          >
            <h3 style={{ margin: '0 0 0.5rem 0' }}>{claim.name}</h3>
            <p style={{ margin: '0.25rem 0', color: '#666' }}>Type: {claim.type}</p>
            <p style={{ margin: '0.25rem 0', color: getStatusColor(claim.status), fontWeight: 'bold' }}>
              Status: {claim.status}
            </p>
            <p style={{ margin: '0.25rem 0', fontWeight: 'bold', color: '#5865F2' }}>{claim.amount}</p>
          </div>
        ))}
      </div>

      <p style={{ marginTop: '1rem', color: '#666' }}>
        Showing {filteredClaims.length} of {mockClaims.length} claims
      </p>
    </div>
  );
};

export default ClaimsFilter;
