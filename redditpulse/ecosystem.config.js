module.exports = {
  apps: [{
    name: 'redditpulse',
    script: 'node_modules/.bin/next',
    args: 'start -p 3002',
    cwd: '/home/petar/clawd/redditpulse',
    instances: 4,  // Use 4 of 16 cores
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3002,
    },
    max_memory_restart: '500M',
    error_file: '/home/petar/clawd/redditpulse/logs/error.log',
    out_file: '/home/petar/clawd/redditpulse/logs/out.log',
    merge_logs: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    // Graceful restart
    kill_timeout: 5000,
    listen_timeout: 10000,
    // Auto restart on crash
    autorestart: true,
    watch: false,
    max_restarts: 10,
    restart_delay: 3000,
  }]
};
