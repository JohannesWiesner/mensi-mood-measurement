const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
 testDir: './tests', reporter: 'list', retries: 0,
 use: { baseURL: 'http://127.0.0.1:8000', trace: 'retain-on-failure' },
 webServer: { command: 'python3 -m http.server 8000 --bind 127.0.0.1', url: 'http://127.0.0.1:8000', reuseExistingServer: !process.env.CI },
 projects: [{name:'Chromium mobile',use:{...devices['Pixel 7']}},{name:'WebKit mobile',use:{...devices['iPhone 13']}},{name:'Firefox desktop',use:{...devices['Desktop Firefox']}}]
});
