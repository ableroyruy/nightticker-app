const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const withGradleVersion = (config) => {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const wrapperDir = path.join(config.modRequest.platformProjectRoot, 'gradle', 'wrapper');
      const wrapperPropsPath = path.join(wrapperDir, 'gradle-wrapper.properties');

      // Ensure directory exists
      if (!fs.existsSync(wrapperDir)) {
        fs.mkdirSync(wrapperDir, { recursive: true });
      }

      if (fs.existsSync(wrapperPropsPath)) {
        let content = fs.readFileSync(wrapperPropsPath, 'utf8');
        // Replace Gradle 9.x with 8.11.1
        content = content.replace(
          /distributionUrl=https\\:\/\/services\.gradle\.org\/distributions\/gradle-[\d.]+-bin\.zip/,
          'distributionUrl=https\\://services.gradle.org/distributions/gradle-8.13-bin.zip'
        );
        fs.writeFileSync(wrapperPropsPath, content);
        console.log('✅ Gradle version changed to 8.11.1');
      }

      return config;
    },
  ]);
};

module.exports = withGradleVersion;
