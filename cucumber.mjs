export default {
  paths: ['bdd/features/**/*.feature'],
  import: ['bdd/support/**/*.ts', 'bdd/steps/**/*.ts'],
  language: 'es',
  format: ['summary', 'progress', 'html:bdd-report/cucumber-report.html'],
};
