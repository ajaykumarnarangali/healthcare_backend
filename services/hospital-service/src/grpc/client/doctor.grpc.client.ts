import grpc from '@grpc/grpc-js';
import { loadProto } from '../loaders/proto.loader.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from "url";

function getCertificate() {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const CERT_PATH = path.resolve(
        __dirname,
        '../../../infrastructure/certificates'
    );

    const clientCert = fs.readFileSync(
        path.join(CERT_PATH, 'hospital-service/server.crt')
    );

    const clientKey = fs.readFileSync(
        path.join(CERT_PATH, 'hospital-service/server.key')
    );

    const caCert = fs.readFileSync(
        path.join(CERT_PATH, 'ca/ca.crt')
    );

    return { clientCert, clientKey, caCert };
}

function generateDoctorClient() {
    const doctorProto = loadProto('doctor.proto') as any;
    const { clientCert, clientKey, caCert } = getCertificate();

    // for client in this way
    const credentials = grpc.credentials.createSsl(
        caCert,
        clientKey,
        clientCert
    );

    const doctorClient = new doctorProto.doctor.DoctorService(
        process.env.DOCTOR_GRPC_URL || 'doctor-service:50053',
        credentials
    );

    return doctorClient;
}

const doctorClient = generateDoctorClient();

export default doctorClient;