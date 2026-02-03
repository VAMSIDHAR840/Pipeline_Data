var replace = require('replace-in-file');
const moment1 = require('moment-timezone');
var timeStamp = moment1(new Date()).tz('Asia/Kolkata').format("MM/DD/YYYY hh:mm:ss A z");
const options = {
    files: [
        'src/environments/environment.ts',
        'src/environments/environment.prod.ts',
    ],
    from: /timeStamp: '(.*)'/g,
    to: "timeStamp: '" + timeStamp + "'",
    allowEmptyPaths: false,
};
try {
    let changedFiles = replace.sync(options);
    if (changedFiles == 0) {
        throw "Please make sure that the file '" + options.files + "' has \"timeStamp: ''\"";
    }
} catch (error) {
    throw error
}