-- ============================================================
-- IT SUPPORT MANAGEMENT SYSTEM - SEED DATA
-- PostgreSQL Initial Data for Oromia Insurance Company
-- ============================================================

-- Replace the placeholder password hashes below with a real bcrypt hash
-- if you want the seeded accounts to be able to log in through the app.

-- ============================================================
-- INSERT ROLES
-- ============================================================
INSERT INTO roles (id, name, description, permissions)
VALUES
    (1, 'customer', 'End users who create and track their own tickets', '["tickets:create","tickets:read:own","messages:create"]'),
    (2, 'agent', 'Support agents who manage tickets and customer conversations', '["tickets:read:queue","tickets:update","tickets:assign:self","messages:reply"]'),
    (3, 'admin', 'Platform administrators with full system access', '["*"]');

-- ============================================================
-- INSERT DEPARTMENTS
-- ============================================================
INSERT INTO departments (id, name, description, code, status)
VALUES
    (1, 'Human Resources', 'Human Resources Department', 'HR', 'active'),
    (2, 'Finance', 'Finance and Accounting Department', 'FIN', 'active'),
    (3, 'Claims', 'Claims Processing Department', 'CLM', 'active'),
    (4, 'Underwriting', 'Underwriting Department', 'UWR', 'active'),
    (5, 'Sales', 'Sales and Marketing Department', 'SAL', 'active'),
    (6, 'IT Support', 'Information Technology Department', 'IT', 'active');

-- ============================================================
-- INSERT CATEGORIES
-- ============================================================
INSERT INTO categories (id, name, description, icon, color, status)
VALUES
    (1, 'Software Issue', 'Software application problems and bugs', 'bug', '#FF6B6B', 'active'),
    (2, 'Hardware Issue', 'Computer hardware problems', 'cpu', '#4ECDC4', 'active'),
    (3, 'Network Issue', 'Network connectivity problems', 'wifi', '#45B7D1', 'active'),
    (4, 'System Access', 'Login and access problems', 'lock', '#F7B731', 'active'),
    (5, 'Email Support', 'Email system issues', 'mail', '#5F27CD', 'active'),
    (6, 'VPN Issues', 'VPN connection problems', 'shield', '#00D2D3', 'active'),
    (7, 'Printer Issues', 'Printer and printing problems', 'printer', '#FF9FF3', 'active'),
    (8, 'Other', 'Other technical issues', 'help-circle', '#95E1D3', 'active');

-- ============================================================
-- INSERT USERS
-- ============================================================
INSERT INTO users (id, first_name, last_name, email, password_hash, role, agent_type, department_id, status)
VALUES
    (1, 'System', 'Administrator', 'admin@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'admin', NULL, 6, 'active'),
    (2, 'Abebe', 'Getnet', 'abebe.getnet@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'agent', 'Software/System', 6, 'active'),
    (3, 'Khadija', 'Mohammed', 'khadija.mohammed@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'agent', 'Software/System', 6, 'active'),
    (4, 'Tewodros', 'Bekele', 'tewodros.bekele@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'agent', 'Hardware/Networking', 6, 'active'),
    (5, 'John', 'Doe', 'john.doe@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'customer', NULL, 1, 'active'),
    (6, 'Sarah', 'Smith', 'sarah.smith@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'customer', NULL, 2, 'active'),
    (7, 'Ahmed', 'Hassan', 'ahmed.hassan@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'customer', NULL, 3, 'active'),
    (8, 'Maria', 'Garcia', 'maria.garcia@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'customer', NULL, 4, 'active'),
    (9, 'David', 'Chen', 'david.chen@oromiainsurance.com', '$2a$10$ymBejvYOqWkdULMcPGM8aO2vL9GGDJuL0jac64rflz4oF2PgrZcsq', 'customer', NULL, 5, 'active');

-- ============================================================
-- INSERT SAMPLE TICKETS
-- ============================================================
INSERT INTO tickets (
    id,
    ticket_number,
    title,
    description,
    category_id,
    priority,
    status,
    customer_id,
    assigned_agent_id,
    department_id,
    created_at,
    updated_at
)
VALUES
    (
        1,
        'TK20260516001',
        'Cannot access email',
        'I cannot log in to my company email account and keep getting an authentication error.',
        5,
        'high',
        'open',
        5,
        NULL,
        1,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        2,
        'TK20260516002',
        'Printer not working',
        'The HP printer on the third floor is not responding to print commands.',
        7,
        'medium',
        'in_progress',
        6,
        4,
        2,
        CURRENT_TIMESTAMP - INTERVAL '2 days',
        CURRENT_TIMESTAMP
    ),
    (
        3,
        'TK20260516003',
        'VPN connection failed',
        'I cannot connect to the company VPN from home and need access for remote work.',
        6,
        'high',
        'pending',
        7,
        4,
        3,
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        CURRENT_TIMESTAMP
    ),
    (
        4,
        'TK20260516004',
        'Application crashed on startup',
        'The claims processing application closes immediately after launch.',
        1,
        'urgent',
        'in_progress',
        8,
        2,
        4,
        CURRENT_TIMESTAMP - INTERVAL '3 days',
        CURRENT_TIMESTAMP
    ),
    (
        5,
        'TK20260516005',
        'Internet is very slow',
        'Internet connectivity is slow enough to block normal work in the sales office.',
        3,
        'medium',
        'open',
        9,
        NULL,
        5,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        6,
        'TK20260516006',
        'Office license expired',
        'The Microsoft Office license appears to be expired and needs renewal.',
        1,
        'low',
        'resolved',
        5,
        3,
        1,
        CURRENT_TIMESTAMP - INTERVAL '7 days',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    );

-- ============================================================
-- INSERT SAMPLE COMMENTS
-- ============================================================
INSERT INTO comments (id, ticket_id, user_id, comment_text, is_solution, is_internal, created_at)
VALUES
    (1, 1, 5, 'I have already tried restarting Outlook, but I still get error 0x80070005.', FALSE, FALSE, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
    (2, 1, 2, 'This looks like a permissions issue. I am checking the mailbox policy now.', FALSE, TRUE, CURRENT_TIMESTAMP - INTERVAL '1 hour'),
    (3, 2, 4, 'The printer has been reset and is responding again. Please test one print job.', TRUE, FALSE, CURRENT_TIMESTAMP - INTERVAL '6 hours'),
    (4, 3, 4, 'Reviewing VPN gateway logs and checking whether your account is allowed on the remote access group.', FALSE, TRUE, CURRENT_TIMESTAMP - INTERVAL '12 hours'),
    (5, 4, 2, 'The application was updated to the latest build. Please test again and confirm whether it opens.', TRUE, FALSE, CURRENT_TIMESTAMP - INTERVAL '2 days'),
    (6, 6, 3, 'The Office license has been renewed successfully. You should be able to use the apps again.', TRUE, FALSE, CURRENT_TIMESTAMP - INTERVAL '1 day');

-- ============================================================
-- INSERT SAMPLE NOTIFICATIONS
-- ============================================================
INSERT INTO notifications (id, user_id, ticket_id, title, message, notification_type, is_read, created_at)
VALUES
    (1, 5, 1, 'Ticket Created', 'Your support ticket TK20260516001 has been created.', 'ticket_created', TRUE, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
    (2, 2, 1, 'New Ticket Assigned', 'Ticket TK20260516001 is waiting in your queue.', 'ticket_assigned', FALSE, CURRENT_TIMESTAMP - INTERVAL '90 minutes'),
    (3, 6, 2, 'Ticket Updated', 'Your ticket TK20260516002 status has been updated to In Progress.', 'status_updated', TRUE, CURRENT_TIMESTAMP - INTERVAL '5 hours'),
    (4, 7, 3, 'Ticket Status Change', 'Your ticket TK20260516003 is now Pending.', 'status_updated', FALSE, CURRENT_TIMESTAMP - INTERVAL '10 hours'),
    (5, 8, 4, 'Comment Added', 'A support agent has added a reply to your ticket TK20260516004.', 'comment_added', TRUE, CURRENT_TIMESTAMP - INTERVAL '1 day');

-- ============================================================
-- RESET SEQUENCES
-- ============================================================
SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles));
SELECT setval('departments_id_seq', (SELECT MAX(id) FROM departments));
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('tickets_id_seq', (SELECT MAX(id) FROM tickets));
SELECT setval('comments_id_seq', (SELECT MAX(id) FROM comments));
SELECT setval('notifications_id_seq', (SELECT MAX(id) FROM notifications));
SELECT setval('ticket_seq', 100);

-- ============================================================
-- END OF SEED DATA
-- ============================================================
