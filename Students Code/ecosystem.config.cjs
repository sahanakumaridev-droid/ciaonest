module.exports = {
    apps: [
      {
        name: 'ciaonest-backend',
        cwd: '/home/deploy/ciaonest-repo/backend',
        script: 'src/server.js',
        instances: 1,
        autorestart: true,
        max_memory_restart: '512M',
        env: {
          NODE_ENV: 'production',
        },
      },
      {
        name: 'ciaonest-student',
        cwd: '/home/deploy/ciaonest-repo/student',
        script: 'node_modules/.bin/next',
        args: 'start -p 3000',
        instances: 1,
        autorestart: true,
        max_memory_restart: '512M',
        env: {
          NODE_ENV: 'production',
          PORT: '3000',
        },
      },
      {
        name: 'ciaonest-admin',
        cwd: '/home/deploy/ciaonest-repo/admin',
        script: 'node_modules/.bin/vite',
        args: 'preview',
        instances: 1,
        autorestart: true,
        max_memory_restart: '256M',
        env: {
          NODE_ENV: 'production',
        },
      },
      {
        name: 'ciaonest-landlord',
        cwd: '/home/deploy/ciaonest-repo/landlord',
        script: 'node_modules/.bin/vite',
        args: 'preview',
        instances: 1,
        autorestart: true,
        max_memory_restart: '256M',
        env: {
          NODE_ENV: 'production',
        },
      },
    ],
  };
  