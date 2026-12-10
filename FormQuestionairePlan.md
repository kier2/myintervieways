# Feature Request: Reveal Suggested Answer After Questionnaire Submission

Update my WordPress Developer Interview Study Guide web app using the existing JSON question data.

## Main Requirement

When I open an interview question, I want to answer it myself first without seeing the suggested answer.

The suggested/corrected answer must only become visible after I submit my response.

## Expected User Flow

1. Display the interview question.
2. Display a text area where I can type my own answer.
3. Do NOT display the suggested answer, STAR breakdown, or explanation before submission.
4. Add a **Submit Answer** button.
5. When I click Submit Answer:
   - Validate that my response is not empty.
   - Save my submitted response in the app's state.
   - Reveal the suggested/corrected answer from the JSON data.
   - Display the STAR breakdown or recommended process when available.
   - Keep my submitted answer visible so I can compare it with the suggested answer.

## Answer Review Layout

After submission, display the content in this order:

### 1. Your Answer
Show the exact response I submitted.

### 2. Suggested Answer
Show the corrected answer from the JSON question data.

### 3. What to Remember
Display the important points, steps, or key terms associated with that question.

### 4. Self-Assessment
Allow me to mark my answer as:
- Needs Improvement
- Almost There
- Confident

### 5. Practice Again
Add a button that resets the question so I can answer it again. Hide the suggested answer until I submit the new response.

## Important Behavior

- Never reveal the suggested answer before submission.
- Do not automatically submit when I type.
- Do not clear my submitted answer when revealing the suggested answer.
- Keep the question visible during the review.
- Make the text area comfortable to use on a mobile phone.
- Make the suggested answer easy to read without excessive scrolling.
- Preserve the existing question categories and JSON data structure.
- Support both the three main recruiter questions and all follow-up questions.
- For STAR questions, display Situation, Task, Action, and Result after submission.
- For workflow questions, display the recommended process after submission.
- If a question has no STAR breakdown or process field, display the available answer and key information instead.

## Data Handling

Use the existing JSON file as the source of truth.

Use the question's unique ID to track its submitted answer and self-assessment. Keep the data structure flexible so I can migrate it to Firebase later.

For now, local storage can be used to preserve my practice answers and progress after refreshing the page.

## Design

Keep the existing app design and styling. Add a clean interview practice experience that works well on mobile and desktop.

The main objective is to make this work like a real mock interview: I should think through the question, write my answer, submit it, and only then compare my response with the suggested answer.

Do not remove or rewrite the existing interview questions and answers. Implement this as an additional feature.