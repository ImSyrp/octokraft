import type { TechIconDef } from './tech-dylan.js'

export const DEVOPS_TECH_ICONS: TechIconDef[] = [
  {
    id: 'terraform',
    name: 'Terraform',
    category: 'databases-cloud',
    color: '#844FBA',
    svg: (c) =>
      `<polygon points="4,3.5 9.5,6.7 9.5,13 4,9.8" stroke="${c}" stroke-width="1.5" stroke-linejoin="round" fill="${c}" fill-opacity="0.25"/><polygon points="10.8,7.4 16.3,10.6 16.3,16.9 10.8,13.7" stroke="${c}" stroke-width="1.5" stroke-linejoin="round" fill="${c}" fill-opacity="0.45"/><polygon points="10.8,15.2 16.3,18.4 16.3,22 10.8,18.8" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><polygon points="17.5,7.4 22.2,4.7 22.2,11 17.5,13.7" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  {
    id: 'ansible',
    name: 'Ansible',
    category: 'databases-cloud',
    color: '#EE0000',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M12.2 6.5L16.2 16.5L11.4 12.6L8.2 16.5L12.2 6.5Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
  },
  {
    id: 'azure',
    name: 'Azure',
    category: 'databases-cloud',
    color: '#0078D4',
    svg: (c) =>
      `<path d="M13 3.5L5.2 18.5H9.6L15 8L19.5 18.5H11.5L13 15.5H15.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 3.5L21 18.5H18" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'prometheus',
    name: 'Prometheus',
    category: 'databases-cloud',
    color: '#E6522C',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.7"/><path d="M12 15.5C9.2 15.5 7.8 13.6 8.3 11.1C8.8 12.1 9.6 12.3 9.9 10.6C10.3 8.8 11.6 7.4 12 6.2C12.7 8 13.8 9.2 14.1 10.9C14.5 12 15 11.9 15.6 10.8C16.2 13.4 14.8 15.5 12 15.5Z" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><line x1="8" y1="18" x2="16" y2="18" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    id: 'grafana',
    name: 'Grafana',
    category: 'databases-cloud',
    color: '#F46800',
    svg: (c) =>
      `<path d="M12 19C7.8 19 4.8 16 4.8 11.8C4.8 7.5 8 4.6 12.1 4.6C16 4.6 18.8 7.3 18.8 10.8C18.8 13.8 16.5 16 13.6 16C11.4 16 9.8 14.4 9.8 12.3C9.8 10.7 11 9.6 12.5 9.6C13.7 9.6 14.5 10.4 14.5 11.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><path d="M12 2.5V4.6M18.2 5.4L16.7 6.9M21.2 11.5H19M5.8 5.4L7.3 6.9M2.8 11.5H5" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`,
  },
  {
    id: 'datadog',
    name: 'Datadog',
    category: 'databases-cloud',
    color: '#632CA6',
    svg: (c) =>
      `<rect x="4" y="4" width="16" height="16" rx="3" stroke="${c}" stroke-width="1.7"/><path d="M7.5 16L9.5 10.5L12 13L14.5 8.5L16.5 16" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="10.5" r="1" fill="${c}"/><circle cx="14.5" cy="8.5" r="1" fill="${c}"/>`,
  },
  {
    id: 'sentry',
    name: 'Sentry',
    category: 'databases-cloud',
    color: '#8B5CF6',
    svg: (c) =>
      `<path d="M13.3 4.2L19.8 15.8C20.2 16.5 19.7 17.5 18.8 17.5H15.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 8.2L16.3 17.5H12.4" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 12.2L11.7 17.5H5.2C4.3 17.5 3.8 16.5 4.2 15.8L6.8 11.2" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'databases-cloud',
    color: '#FC6D26',
    svg: (c) =>
      `<path d="M12 20.2L4.2 14.3L6.2 4.5L9.3 10.8H14.7L17.8 4.5L19.8 14.3L12 20.2Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M4.2 14.3L9.3 10.8L12 20.2L14.7 10.8L19.8 14.3" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`,
  },
  {
    id: 'bitbucket',
    name: 'Bitbucket',
    category: 'databases-cloud',
    color: '#2684FF',
    svg: (c) =>
      `<path d="M3.5 5H20.5L18.4 19H5.6L3.5 5Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.8 10H15.2L14.3 15H9.7L8.8 10Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
  },
  {
    id: 'githubactions',
    name: 'GitHub Actions',
    category: 'databases-cloud',
    color: '#2088FF',
    svg: (c) =>
      `<circle cx="7" cy="7" r="3" stroke="${c}" stroke-width="1.7"/><circle cx="17" cy="7" r="3" stroke="${c}" stroke-width="1.7"/><circle cx="12" cy="17.5" r="3" stroke="${c}" stroke-width="1.7"/><path d="M10 7H14M8.5 9.6L10.8 14.8M15.5 9.6L13.2 14.8" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><polygon points="6.2,5.6 8.6,7 6.2,8.4" fill="${c}"/>`,
  },
  {
    id: 'bash',
    name: 'Bash',
    category: 'languages',
    color: '#4EAA25',
    svg: (c) =>
      `<rect x="3" y="4.5" width="18" height="15" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M7 9.5L10.2 12L7 14.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="14.8" x2="16.5" y2="14.8" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    category: 'frameworks',
    color: '#05998B',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M13 5.5L8 13H12L11 18.5L16 11H12L13 5.5Z" fill="${c}"/>`,
  },
  {
    id: 'dynamodb',
    name: 'DynamoDB',
    category: 'databases-cloud',
    color: '#4053D6',
    svg: (c) =>
      `<ellipse cx="12" cy="6" rx="7" ry="2.6" stroke="${c}" stroke-width="1.7"/><path d="M5 6V17.5C5 19 8.1 20 12 20C15.9 20 19 19 19 17.5V6" stroke="${c}" stroke-width="1.7"/><path d="M12.8 9.2L9.4 13.5H12.2L11.2 17.5L14.8 13H12L12.8 9.2Z" fill="${c}"/>`,
  },
  {
    id: 'sonarqube',
    name: 'SonarQube',
    category: 'tools-os',
    color: '#4E9BCD',
    svg: (c) =>
      `<path d="M4.5 18.5C4.5 11.8 9.8 6.5 16.5 6.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><path d="M4.5 14C4.5 9.8 7.8 6.5 12 6.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.75"/><path d="M8.5 18.5C8.5 14 12 10.5 16.5 10.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><circle cx="17.5" cy="17.5" r="2.2" fill="${c}"/>`,
  },
  {
    id: 'trivy',
    name: 'Trivy',
    category: 'tools-os',
    color: '#19A7CE',
    svg: (c) =>
      `<path d="M12 3L19.5 6V11.8C19.5 16.4 16.4 19.7 12 21.2C7.6 19.7 4.5 16.4 4.5 11.8V6L12 3Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.5 11.2L11 13.7L15.8 8.8" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
]
