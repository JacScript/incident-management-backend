// export async function up(queryInterface) {
//     await queryInterface.bulkInsert('roles', [
//         {
//             name: 'citizen',
//             description: 'Can report incidents and view personal reports',
//             is_system: true,
//             created_at: new Date(),
//             updated_at: new Date()
//         },
//         {
//             name: 'authority_staff',
//             description: 'Can process assigned incidents',
//             is_system: true,
//             created_at: new Date(),
//             updated_at: new Date()
//         },
//         {
//             name: 'authority_admin',
//             description: 'Can manage categories and staff',
//             is_system: true,
//             created_at: new Date(),
//             updated_at: new Date()
//         },
//         {
//             name: 'super_admin',
//             description: 'Full system access',
//             is_system: true,
//             created_at: new Date(),
//             updated_at: new Date()
//         }
//     ], {});
// }
// export async function down(queryInterface) {
//     await queryInterface.bulkDelete('roles', null, {});
// }



export const up = async (queryInterface) => {
  await queryInterface.bulkInsert('roles', [
    {
      name: 'citizen',
      description: 'Can report incidents and view personal reports',
      is_system: true,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      name: 'authority_staff',
      description: 'Can process assigned incidents',
      is_system: true,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      name: 'authority_admin',
      description: 'Can manage categories and staff',
      is_system: true,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      name: 'super_admin',
      description: 'Full system access',
      is_system: true,
      created_at: new Date(),
      updated_at: new Date()
    }
  ], {});
};

export const down = async (queryInterface) => {
  await queryInterface.bulkDelete('roles', null, {});
};