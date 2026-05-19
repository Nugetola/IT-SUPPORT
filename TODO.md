# TODO

- [x] Add backend admin endpoint `GET /api/admin/users/presence` returning users with online/offline presence
- [x] Wire the new endpoint in `backend/routes/adminRoutes.js`

- [x] Update frontend `UsersPage.jsx` to fetch presence-aware user list


- [x] Add realtime updates in `UsersPage.jsx` using `presence:update` socket event
- [ ] Quick sanity check: run lint/build (if available) and verify endpoint contract

