import { connect, JSONCodec, JetStreamManager } from 'nats';

async function restoreNatsStream() {
    const NATS_URL = 'nats://localhost:4222';
    const STREAM_NAME = 'ECO_EVENTS';
    const STREAM_SUBJECTS = ['events.*'];

    try {
        console.log(`Connecting to NATS at ${NATS_URL}...`);
        const nc = await connect({ servers: NATS_URL });
        console.log('Connected successfully.');

        const jsm = await nc.jetstreamManager();
        
        try {
            const stream = await jsm.streams.info(STREAM_NAME);
            console.log(`Stream '${STREAM_NAME}' already exists.`);
            
            const currentSubjects = stream.config.subjects;
            const needsUpdate = !STREAM_SUBJECTS.every(s => currentSubjects.includes(s)) || 
                               currentSubjects.length !== STREAM_SUBJECTS.length;

            if (needsUpdate) {
                console.log(`Subjects mismatch. Expected ${JSON.stringify(STREAM_SUBJECTS)}, found ${JSON.stringify(currentSubjects)}. Updating...`);
                await jsm.streams.update(STREAM_NAME, {
                    subjects: STREAM_SUBJECTS
                });
                console.log(`Stream '${STREAM_NAME}' updated successfully.`);
            } else {
                console.log(`Stream '${STREAM_NAME}' configuration is correct.`);
            }
        } catch (err: any) {
            if (err.code === 'jetstream.stream_not_found' || err.message.includes('not found')) {
                console.log(`Stream '${STREAM_NAME}' not found. Creating...`);
                await jsm.streams.add({
                    name: STREAM_NAME,
                    subjects: STREAM_SUBJECTS
                });
                console.log(`Stream '${STREAM_NAME}' created successfully with subjects ${JSON.stringify(STREAM_SUBJECTS)}.`);
            } else {
                throw err;
            }
        }

        await nc.close();
        console.log('NATS connection closed.');
        process.exit(0);
    } catch (error) {
        console.error('Error restoring NATS stream:', error);
        process.exit(1);
    }
}

restoreNatsStream();
