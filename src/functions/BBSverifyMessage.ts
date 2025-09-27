import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";

export async function BBSverifyMessage(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    context.log(`Http function processed request for url "${request.url}"`);

    const name = request.query.get('name') || await request.text() || 'world';
    
    // request Signature and disclosed indexes and messages and the public key and the generators and the header and the proof


    // response Signature and disclosed indexes and messages and the public key and the generators and the header and the proof
    
    return { body: `Hello, ${name}!` };
};

app.http('BBSverifyMessage', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: BBSverifyMessage
});
