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
    (6, 'IT Support', 'Information Technology Department', 'IT', 'active'),
    (7, 'ABDISA AGA BRANCH', 'ABDISA AGA customer branch', 'BR001', 'active'),
    (8, 'AFRICA GODANA BRANCH', 'AFRICA GODANA customer branch', 'BR002', 'active'),
    (9, 'BIRBIRSA BRANCH', 'BIRBIRSA customer branch', 'BR003', 'active'),
    (10, 'BOLE BRANCH', 'BOLE customer branch', 'BR004', 'active'),
    (11, 'BULBULA BRANCH', 'BULBULA customer branch', 'BR005', 'active'),
    (12, 'CHAFFE BRANCH', 'CHAFFE customer branch', 'BR006', 'active'),
    (13, 'CHALCHALI', 'CHALCHALI customer branch', 'BR007', 'active'),
    (14, 'DOKA BORA BRANCH', 'DOKA BORA customer branch', 'BR008', 'active'),
    (15, 'DOLLO BIDDENA BRANCH', 'DOLLO BIDDENA customer branch', 'BR009', 'active'),
    (16, 'EJERSA BRANCH', 'EJERSA customer branch', 'BR010', 'active'),
    (17, 'FIGA BRANCH', 'FIGA customer branch', 'BR011', 'active'),
    (18, 'FINFINNE BRANCH', 'FINFINNE customer branch', 'BR012', 'active'),
    (19, 'GENERAL TADESSE BIRU BRANCH', 'GENERAL TADESSE BIRU customer branch', 'BR013', 'active'),
    (20, 'GERJI BRANCH', 'GERJI customer branch', 'BR014', 'active'),
    (21, 'GOFA BRANCH', 'GOFA customer branch', 'BR015', 'active'),
    (22, 'GOFA GEBRIEL BRANCH', 'GOFA GEBRIEL customer branch', 'BR016', 'active'),
    (23, 'GULELLE BRANCH', 'GULELLE customer branch', 'BR017', 'active'),
    (24, 'HEAD OFFICE BRANCH', 'HEAD OFFICE customer branch', 'BR018', 'active'),
    (25, 'JAMO BRANCH', 'JAMO customer branch', 'BR019', 'active'),
    (26, 'KALITY BRANCH', 'KALITY customer branch', 'BR020', 'active'),
    (27, 'KERSA BRANCH', 'KERSA customer branch', 'BR021', 'active'),
    (28, 'KOLFE BRANCH', 'KOLFE customer branch', 'BR022', 'active'),
    (29, 'KOTOBE BRANCH', 'KOTOBE customer branch', 'BR023', 'active'),
    (30, 'LEBU BRANCH', 'LEBU customer branch', 'BR024', 'active'),
    (31, 'LEMI KURA BRANCH', 'LEMI KURA customer branch', 'BR025', 'active'),
    (32, 'MERKATO BRANCH', 'MERKATO customer branch', 'BR026', 'active'),
    (33, 'MUDA BRANCH', 'MUDA customer branch', 'BR027', 'active'),
    (34, 'SARIS BRANCH', 'SARIS customer branch', 'BR028', 'active'),
    (35, 'TULLU METI BRANCH', 'TULLU METI customer branch', 'BR029', 'active'),
    (36, 'WADESSA BRANCH', 'WADESSA customer branch', 'BR030', 'active'),
    (37, 'ADAMA BRANCH', 'ADAMA customer branch', 'BR031', 'active'),
    (38, 'AMBO BRANCH', 'AMBO customer branch', 'BR032', 'active'),
    (39, 'ASSELA BRANCH', 'ASSELA customer branch', 'BR033', 'active'),
    (40, 'ASSOSA BRANCH', 'ASSOSA customer branch', 'BR034', 'active'),
    (41, 'BAHIR DAR BRANCH', 'BAHIR DAR customer branch', 'BR035', 'active'),
    (42, 'BALE ROBE BRANCH', 'BALE ROBE customer branch', 'BR036', 'active'),
    (43, 'BISHOFTU BRANCH', 'BISHOFTU customer branch', 'BR037', 'active'),
    (44, 'BULE HORA BRANCH', 'BULE HORA customer branch', 'BR038', 'active'),
    (45, 'BURAYU BRANCH', 'BURAYU customer branch', 'BR039', 'active'),
    (46, 'DESSIE BRANCH', 'DESSIE customer branch', 'BR040', 'active'),
    (47, 'DIRE DAWA BRANCH', 'DIRE DAWA customer branch', 'BR041', 'active'),
    (48, 'DODOLA BRANCH', 'DODOLA customer branch', 'BR042', 'active'),
    (49, 'FURI BRANCH', 'FURI customer branch', 'BR043', 'active'),
    (50, 'GAFARSA BRANCH', 'GAFARSA customer branch', 'BR044', 'active'),
    (51, 'GAMBELLA BRANCH', 'GAMBELLA customer branch', 'BR045', 'active'),
    (52, 'GELAN BRANCH', 'GELAN customer branch', 'BR046', 'active'),
    (53, 'GIMBI BRANCH', 'GIMBI customer branch', 'BR047', 'active'),
    (54, 'HARAR BRANCH', 'HARAR customer branch', 'BR048', 'active'),
    (55, 'HAWASSA BRANCH', 'HAWASSA customer branch', 'BR049', 'active'),
    (56, 'HOLETA BRANCH', 'HOLETA customer branch', 'BR050', 'active'),
    (57, 'JIGJIGA BRANCH', 'JIGJIGA customer branch', 'BR051', 'active'),
    (58, 'JIMMA BRANCH', 'JIMMA customer branch', 'BR052', 'active'),
    (59, 'LEGATAFO BRANCH', 'LEGATAFO customer branch', 'BR053', 'active'),
    (60, 'MEKELE BRANCH', 'MEKELE customer branch', 'BR054', 'active'),
    (61, 'MEKI BRANCH', 'MEKI customer branch', 'BR055', 'active'),
    (62, 'METTU BRANCH', 'METTU customer branch', 'BR056', 'active'),
    (63, 'MOJO BRANCH', 'MOJO customer branch', 'BR057', 'active'),
    (64, 'NEKEMTE BRANCH', 'NEKEMTE customer branch', 'BR058', 'active'),
    (65, 'SEBETA BRANCH', 'SEBETA customer branch', 'BR059', 'active'),
    (66, 'SELALE BRANCH', 'SELALE customer branch', 'BR060', 'active'),
    (67, 'SHASHEMENE BRANCH', 'SHASHEMENE customer branch', 'BR061', 'active'),
    (68, 'WOLISO BRANCH', 'WOLISO customer branch', 'BR062', 'active'),
    (69, 'HEAD OFFICE', 'HEAD OFFICE customer branch', 'BR063', 'active');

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
        'TK01',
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
        'TK02',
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
        'TK03',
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
        'TK04',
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
        'TK05',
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
        'TK06',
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
    (1, 5, 1, 'Ticket Created', 'Your support ticket TK01 has been created.', 'ticket_created', TRUE, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
    (2, 2, 1, 'New Ticket Assigned', 'Ticket TK01 is waiting in your queue.', 'ticket_assigned', FALSE, CURRENT_TIMESTAMP - INTERVAL '90 minutes'),
    (3, 6, 2, 'Ticket Updated', 'Your ticket TK02 status has been updated to In Progress.', 'status_updated', TRUE, CURRENT_TIMESTAMP - INTERVAL '5 hours'),
    (4, 7, 3, 'Ticket Status Change', 'Your ticket TK03 is now Pending.', 'status_updated', FALSE, CURRENT_TIMESTAMP - INTERVAL '10 hours'),
    (5, 8, 4, 'Comment Added', 'A support agent has added a reply to your ticket TK04.', 'comment_added', TRUE, CURRENT_TIMESTAMP - INTERVAL '1 day');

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
SELECT setval('ticket_seq', (SELECT MAX(id) FROM tickets));

-- ============================================================
-- END OF SEED DATA
-- ============================================================
