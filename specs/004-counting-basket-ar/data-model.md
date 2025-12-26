# Data Model: Counting Basket AR Game

## Entities

### GameSession
Tracks the overall progress of the 10-question session.
- `id`: string
- `totalQuestions`: number (default: 10)
- `currentQuestionIndex`: number
- `score`: number
- `startTime`: timestamp
- `endTime`: timestamp | null

### Question
Represents a single counting task.
- `targetCount`: number (random 5-15)
- `currentCount`: number
- `objects`: InteractiveObject[]
- `isCompleted`: boolean

### InteractiveObject
Represents an item to be counted.
- `id`: string
- `type`: string (from settings)
- `image`: string (URL or base64)
- `position`: { x: number, y: number }
- `originalPosition`: { x: number, y: number }
- `isGrabbed`: boolean
- `isPlaced`: boolean

### Basket
Defines the target area.
- `bounds`: { x: number, y: number, width: number, height: number }
- `capacity`: number

## State Transitions

1. **START_SESSION**: Initialize `GameSession` with 10 questions.
2. **START_QUESTION**: Generate random `targetCount` and spawn `InteractiveObject`s.
3. **GRAB_OBJECT**: Hand pinch detected within object radius. `isGrabbed` = true.
4. **MOVE_OBJECT**: Update `position` to match hand landmarks.
5. **RELEASE_OBJECT**: Hand pinch released.
   - If within `Basket.bounds`: `isPlaced` = true, `currentCount`++, remove from view.
   - If outside: `position` = `originalPosition`, `isGrabbed` = false.
6. **COMPLETE_QUESTION**: `currentCount` == `targetCount`. Show celebration, move to next question.
7. **COMPLETE_SESSION**: All questions finished. Show final results.
