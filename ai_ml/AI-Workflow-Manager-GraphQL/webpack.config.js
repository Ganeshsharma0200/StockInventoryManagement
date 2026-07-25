const { InjectManifest } = require('workbox-webpack-plugin');

module.exports = {
    // ...existing code...
    plugins: [
        new InjectManifest({
            swSrc: './src/public/service-worker.ts',
            swDest: 'service-worker.js',
            exclude: [/\.map$/, /manifest.*\.js(?:on)?$/],
        })
    ]
};