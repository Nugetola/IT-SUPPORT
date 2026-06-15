import { useState } from 'react';
import { Laptop, Network, AppWindow, Database, ChevronDown, ChevronUp } from 'lucide-react';
import '../styles/IssueCategorySelector.css';

const ISSUE_CATEGORIES = [
  {
    id: 'hw',
    title: 'Hardware',
    description: 'Devices & peripherals',
    icon: Laptop,
    color: 'blue',
    issueTypes: [
      'Desktop Computer',
      'Laptop',
      'Printer',
      'Scanner',
      'Monitor',
      'Keyboard',
      'Mouse',
      'UPS / Power Supply',
      'Telephone',
      'Server Hardware'
    ]
  },
  {
    id: 'net',
    title: 'Network & connectivity',
    description: 'Internet, VPN, firewall',
    icon: Network,
    color: 'green',
    issueTypes: [
      'Internet Connection',
      'WiFi Connection',
      'VPN Access',
      'Network Drive',
      'LAN Connection',
      'Router Failure',
      'Switch Failure',
      'Firewall Issue'
    ]
  },
  {
    id: 'sw',
    title: 'Software & OS',
    description: 'Apps, installs, patches',
    icon: AppWindow,
    color: 'purple',
    issueTypes: [
      'Windows Issue',
      'Linux Issue',
      'macOS Issue',
      'Software Installation',
      'Software Upgrade',
      'Application Error',
      'Email Configuration',
      'Antivirus Issue',
      'License Activation'
    ]
  },
  {
    id: 'sys',
    title: 'System & policy',
    description: 'DB, endorsement, policy',
    icon: Database,
    color: 'orange',
    issueTypes: [
      'Endorsement processing issues',
      'Policy creation / configuration',
      'Database errors or access issues',
      'System integration failures',
      'Backend / API failures',
      'Reporting & data export issues'
    ]
  }
];

export default function IssueCategorySelector({ value, onChange }) {
  const [expandedId, setExpandedId] = useState(null);

  const toggleCategory = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleSelectIssue = (categoryId, issueType) => {
    onChange({ category: categoryId, issueType });
    setExpandedId(categoryId);
  };

  return (
    <div className="issue-category-field">
      <label className="issue-category-label">
        Issue Category &amp; Type <span className="required">*</span>
      </label>
      <p className="issue-category-hint">Click a category to expand it, then select your specific issue.</p>

      <div className="issue-category-grid">
        {ISSUE_CATEGORIES.map(({ id, title, description, icon: Icon, color, issueTypes }) => {
          const isExpanded = expandedId === id;
          const isActiveCategory = value?.category === id;

          return (
            <div className="issue-category-cell" key={id}>
              <button
                type="button"
                className={`issue-category-card issue-category-card--${color} ${
                  isExpanded ? 'is-expanded' : ''
                } ${isActiveCategory ? 'is-active' : ''}`}
                onClick={() => toggleCategory(id)}
              >
                <span className={`issue-category-icon issue-category-icon--${color}`}>
                  <Icon size={20} />
                </span>
                <span className="issue-category-text">
                  <span className="issue-category-title">{title}</span>
                  <span className="issue-category-desc">{description}</span>
                </span>
                <span className="issue-category-chevron">{isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span>
              </button>

              {isExpanded && (
                <div className="issue-type-panel">
                  {issueTypes.map((issueType) => (
                    <button
                      type="button"
                      key={issueType}
                      className={`issue-type-option ${
                        value?.category === id && value?.issueType === issueType ? 'is-selected' : ''
                      }`}
                      onClick={() => handleSelectIssue(id, issueType)}
                    >
                      {issueType}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {value?.category && value?.issueType && (
        <div className="issue-category-selected">
          Selected:&nbsp;
          <strong>{ISSUE_CATEGORIES.find((c) => c.id === value.category)?.title}</strong>
          &nbsp;→&nbsp;{value.issueType}
        </div>
      )}
    </div>
  );
}

