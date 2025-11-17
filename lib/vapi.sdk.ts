// import Vapi from "@vapi-ai/web";

// export const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN!);

import VapiClient from "@vapi-ai/web";
export const vapi = new VapiClient(process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN!);
