import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { BBS } from './bbs';
import * as utils from './utils';
import { count } from "console";

let signature: Uint8Array;
let messages: string | null;
let rawMsg: string | null;
let msg: Uint8Array[];
let mesgs: theMessages;
let disclosed_indexes: number[];

interface theMessage   {
    attribute: string[];
    value: string[];
}

interface theMessages   {
    messages: theMessage[];
}   

export async function httpTrigger1(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    context.log(`Http function processed request for url "${request.url}"`);

    messages = request.query.get('messages') || await request.text() || 'world';

    void (async () => {
        try {
            const bbs = new BBS();

            // generate issuer keys
            const SK = bbs.KeyGen(crypto.getRandomValues(new Uint8Array(32)));
            const PK = bbs.SkToPk(SK);

            mesgs = JSON.parse(messages || '[]') as theMessages;
 
            // create the generators
            
            const s2 = '": "';
            const count = (messages.match(new RegExp(s2, "g")) || []).length;
            //console.log(count);            // console.log(matches.length)

            let length: number = count;

            const generators = await bbs.create_generators(length);
    
            rawMsg = JSON.stringify(mesgs); 
           
            let msg = new Array(length);
            for (let i = 0; i < length; i++) {
                msg[i]=bbs.MapMessageToScalarAsHash(Buffer.from(rawMsg[i], "utf-8")); // set message to a known value for testing
            }   

                       
            // create the signature
            const header = Buffer.from("HEADER", "utf-8");
            signature = bbs.Sign(SK, PK, header, msg, generators);

            // validate the signature
            bbs.Verify(PK, signature, header, msg, generators);

            // randomly disclose each message
            disclosed_indexes = Array(length).fill(0).map((v, i, a) => i).filter(v => { return Math.random() > 0.5; }); // random coin flip for each message
            const ph = Buffer.from("PRESENTATION HEADER", "utf-8");

            const proof = bbs.ProofGen(PK, signature, header, ph, msg, generators, disclosed_indexes);
            const disclosed_msg = utils.filterDisclosedMessages(msg, disclosed_indexes);

            bbs.ProofVerify(PK, proof, header, ph, disclosed_msg, generators, disclosed_indexes);

        }
        catch (e) {
            console.log(e);
        }
        console.log("done");
        console.log(signature);
        console.log(disclosed_indexes);
    })();

    // return Signature and disclosed indexes and messages and the public key and the generators and the header
    

 return { body: '{signature:' +  " " + JSON.stringify(signature) + " " + disclosed_indexes + "}" };

}






















app.http('httpTrigger1', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: httpTrigger1
});
