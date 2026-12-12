const path = require("path");

module.exports = {
  apps: [
    {
      name: "thulasi-crackers",
      script: path.resolve(__dirname, "server/server.js"),
      cwd: path.resolve(__dirname, "server"),
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "development",
        PORT: 5036,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 5036,
      },
      error_file: path.resolve(__dirname, "logs/pm2-error.log"),
      out_file: path.resolve(__dirname, "logs/pm2-out.log"),
      merge_logs: true,
      time: true,
    },
  ],
};
