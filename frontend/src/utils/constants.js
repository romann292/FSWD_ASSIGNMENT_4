export const ROLES = {
  REQUESTER: 'REQUESTER',
  TECHNICIAN: 'TECHNICIAN',
  DISPATCHER: 'DISPATCHER',
};

export const ROLE_LABELS = {
  REQUESTER: 'Requester',
  TECHNICIAN: 'Technician',
  DISPATCHER: 'Dispatcher',
};

export const STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'];

export const STATUS_LABELS = {
  OPEN: 'Open',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled',
};

/** The normal path a request travels; CANCELLED leaves it from OPEN. */
export const LIFECYCLE = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

/** Business limits enforced by the backend, shown in the UI before the user hits them. */
export const LIMITS = {
  requesterActive: 5,
  technicianActive: 3,
};

export const ACTIVE_REQUEST_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

export const DEMO_ACCOUNTS = [
  { role: 'DISPATCHER', name: 'Facilities Dispatcher', email: 'dispatcher@fixflow.edu' },
  { role: 'TECHNICIAN', name: 'Ali Khan', email: 'tech.ali@fixflow.edu' },
  { role: 'TECHNICIAN', name: 'Hamza Tariq', email: 'tech.hamza@fixflow.edu' },
  { role: 'REQUESTER', name: 'Dr. Sarah Ahmed', email: 'sarah.ahmed@fixflow.edu' },
  { role: 'REQUESTER', name: 'Bilal Hassan', email: 'bilal.hassan@fixflow.edu' },
];

export const DEMO_PASSWORD = 'Password123';
