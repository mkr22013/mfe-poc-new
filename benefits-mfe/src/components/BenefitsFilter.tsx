import React from 'react';

interface BenefitsFilterProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
}

const mockBenefits = [
  { id: 1, name: 'Health Insurance', type: 'health', amount: '$500/mo' },
  { id: 2, name: 'Dental Coverage', type: 'dental', amount: '$100/mo' },
  { id: 3, name: '401k Match', type: 'retirement', amount: '5%' },
  { id: 4, name: 'Life Insurance', type: 'insurance', amount: '$50k' },
  { id: 5, name: 'Vision Care', type: 'vision', amount: '$50/mo' },
];

const BenefitsFilter: React.FC<BenefitsFilterProps> = ({ selectedType, onTypeChange }) => {
  const filteredBenefits =
    selectedType === 'all'
      ? mockBenefits
      : mockBenefits.filter((b) => b.type === selectedType);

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
          <option value="all">All Benefits</option>
          <option value="health">Health</option>
          <option value="dental">Dental</option>
          <option value="vision">Vision</option>
          <option value="retirement">Retirement</option>
          <option value="insurance">Insurance</option>
        </select>
      </div>

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
        {filteredBenefits.map((benefit) => (
          <div
            key={benefit.id}
            style={{
              padding: '1rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              background: 'white',
            }}
          >
            <h3 style={{ margin: '0 0 0.5rem 0' }}>{benefit.name}</h3>
            <p style={{ margin: 0, color: '#666' }}>Type: {benefit.type}</p>
            <p style={{ margin: 0, fontWeight: 'bold', color: '#5865F2' }}>{benefit.amount}</p>
          </div>
        ))}
      </div>

      <p style={{ marginTop: '1rem', color: '#666' }}>
        Showing {filteredBenefits.length} of {mockBenefits.length} benefits
      </p>
    </div>
  );
};

export default BenefitsFilter;
