// import db from '../db/models/index.js';

// export const getPendingUsers = async (req, res) => {
//   try {
//     const users = await db.User.findAll({
//       include: [
//         {
//           model: db.Authority,
//           where: { is_approved: false },
//           required: true
//         },
//         {
//           model: db.ApprovalRequest,
//           where: { status: 'pending' }
//         },
//         {
//           model: db.Role,
//           through: { attributes: [] }
//         }
//       ]
//     });

//     res.json(users.map(user => ({
//       id: user.id,
//       email: user.email,
//       full_name: user.Authority.full_name,
//       department: user.Authority.department,
//       requested_role: user.ApprovalRequests[0].requested_role,
//       roles: user.Roles.map(role => role.name)
//     })));
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to fetch pending users' });
//   }
// };

// export const approveUser = async (req, res) => {
//   try {
//     const { userId } = req.params;
//     const { role } = req.body;

//     const user = await db.User.findByPk(userId, {
//       include: [db.Authority]
//     });

//     if (!user) {
//       return res.status(404).json({ error: 'User not found' });
//     }

//     // Update authority approval status
//     await db.Authority.update(
//       { is_approved: true },
//       { where: { user_id: userId } }
//     );

//     // Assign the approved role
//     const roleRecord = await db.Role.findOne({ where: { name: role } });
//     await user.addRole(roleRecord);

//     // Update approval request
//     await db.ApprovalRequest.update(
//       { 
//         status: 'approved',
//         approved_by: req.user.id,
//         notes: `Approved as ${role}`
//       },
//       { where: { user_id: userId } }
//     );

//     res.json({ message: 'User approved successfully' });
//   } catch (error) {
//     res.status(400).json({ error: 'Approval failed' });
//   }
// };

// export const rejectUser = async (req, res) => {
//   try {
//     const { userId } = req.params;
//     const { reason } = req.body;

//     await db.ApprovalRequest.update(
//       { 
//         status: 'rejected',
//         approved_by: req.user.id,
//         notes: reason || 'Rejected by admin'
//       },
//       { where: { user_id: userId } }
//     );

//     res.json({ message: 'User registration rejected' });
//   } catch (error) {
//     res.status(400).json({ error: 'Rejection failed' });
//   }
// };