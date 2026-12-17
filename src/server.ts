import configurations from './config/env';
import app from './app'
import {initDB} from './config/db';

const port = configurations.port;
const main = async() => {
    initDB();
    
    app.listen(port, () => {
        console.log(`Example app listening on port ${port}`)
    })
}

main();