import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
  // Immediately start the background process, passing the request object.
  // This allows us to send a response before processing the request body.
  (async (req: Request) => {
    try {
      const { type, role, level, techstack, amount, userid } = await req.json();

      // Perform validation inside the background task.
      if (!type || !role || !level || !techstack || !amount || !userid) {
        console.error("Validation Error: Missing required fields in request.", {
          body: { type, role, level, techstack, amount, userid },
        });
        // We can't return an error to the user, but we can stop execution.
        return;
      }

      const techStackArray = techstack.split(",").map((t: string) => t.trim());

      // Ensure 'amount' is a number for the prompt.
      const numberOfQuestions = parseInt(amount, 10) || 5; // Default to 5 if parsing fails.

      const { object: questionsData } = await generateObject({
        model: google("gemini-1.5-flash-001"),
        schema: z.object({
          questions: z.array(z.string()),
        }),
        prompt: `Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techStackArray.join(", ")}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${numberOfQuestions}.
        Please return only the questions, without any additional text.
        The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
    `,
      });

      const interview = {
        role: role,
        type: type,
        level: level,
        techstack: techStackArray,
        questions: questionsData.questions,
        userId: userid,
        finalized: false,
        coverImage: getRandomInterviewCover(),
        createdAt: new Date().toISOString(),
      };

      await db.collection("interviews").add(interview);
    } catch (error) {
      console.error("Error during background interview generation:", error);
      // Since the response has already been sent, we can only log the error.
    }
  })(request);

  // Return an immediate 200 OK response to Vapi to prevent it from failing.
  // A simple, empty JSON object is sufficient.
  return Response.json({}, { status: 200 });
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}
