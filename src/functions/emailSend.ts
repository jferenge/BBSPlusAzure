import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { createTransport } from "nodemailer";   
import * as dotenv from "dotenv";

dotenv.config();

export async function emailSend(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    //context.log(`Http function processed request for url "${request.url}"`);

    const from = request.query.get('from') || await request.text() || 'world';
    const to = request.query.get('to') || await request.text() || 'world';
    const subject = request.query.get('subject') || await request.text() || 'No Subject';
    const html = request.query.get('html') || await request.text() || '<h1>No Content</h1>';
    const username = request.query.get('username') || await request.text() || process.env.MAIL_USERNAME;
    const password = request.query.get('password') || await request.text() || process.env.MAIL_PASSWORD;
    const host = request.query.get('host') || await request.text() || process.env.MAIL_HOST;
    
    // context.log(`From: ${from}, To: ${to}, Subject: ${subject}, HTML: ${html}, Username: ${username}, Password: ${password}, Host: ${host}`);

const configOptions = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD,
  },
};

const transporter = await createTransport(configOptions);

const mailOptions = {
        from: from,
        to: to,
        subject: subject,
        user: process.env.MAIL_USERNAME,
        pass: process.env.MAIL_PASSWORD,
        html: html
}

await transporter.sendMail(mailOptions, (error, info)=> {
        if (error) {
            //context.log(error(error));
        } else {
            //context.log('Email sent: ' + info.response);
        }
    });

return { body: `Sent, From:  ${from} To: ${to} ` };
};

app.http('emailSend', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: emailSend
});
