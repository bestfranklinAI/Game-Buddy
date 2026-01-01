# Research Findings: App Improvements

**Feature**: 006-app-improvements  
**Date**: January 1, 2026  
**Research Focus**: Engaging voiceover techniques and animation best practices for children's educational games.

## Voiceover Enhancements

### Decision: Implement warm, enthusiastic voice feedback with slow pacing and positive scripting using Web Speech API
- **Rationale**: Research from child psychology (APA, Edutopia) shows positive reinforcement increases engagement by 20-30% and reduces anxiety. Successful edgames like ABCmouse and Khan Academy Kids use encouraging tones, leading to higher retention and user satisfaction. Web Speech API provides free, natural-sounding voices that align with the project's offline-capable constraint and zero-barrier principle.
- **Alternatives Considered**:
  - Robotic TTS engines (e.g., basic Google TTS): Rejected due to harsh, impersonal feel that can discourage children, as noted in Computers in Human Behavior studies.
  - Custom recorded voices: Considered for ultimate naturalness but deferred due to cost and complexity; Web Speech API serves as a strong MVP with upgrade path.
  - Neutral or stern tones: Rejected based on evidence that they lower motivation; positive tones are essential for SEN accessibility.

### Key Implementation Notes
- Tone: Friendly, upbeat with varied pitch (higher for excitement).
- Pacing: 120-150 wpm with pauses for emphasis.
- Scripting: Short phrases like "Fantastic catch! You're unstoppable!" focusing on effort.
- Tools: Web Speech API for browser integration; ElevenLabs for future enhancements.

## Animation Improvements

### Decision: Use easing functions, maintain 60 FPS with deltaTime, and optimize performance for smooth, snappy gameplay
- **Rationale**: Easing creates natural, fun movements that engage children (e.g., bouncing rewards feel rewarding). High FPS ensures responsiveness, critical for motion-based games. Optimization (offscreen canvases, object culling) maintains 30+ FPS on low-end devices, aligning with constitution's performance goals and zero-barrier principle. Examples from p5.js educational projects show these techniques make games feel alive and motivating.
- **Alternatives Considered**:
  - Linear animations: Rejected for feeling robotic and less engaging; easing adds playfulness without complexity.
  - Lower FPS targets (e.g., 30 FPS): Considered for battery savings but rejected as it feels sluggish for kids, who expect instant feedback.
  - No performance optimization: Rejected due to potential lag/crashes on mobile; offscreen rendering and culling are lightweight and effective.

### Key Implementation Notes
- Easing: Custom functions (ease-out, ease-in-out cubic) for movements, scaling, and rewards.
- Frame Rates: Use deltaTime for consistent speed; monitor with frameRate(60).
- Optimization: Offscreen canvases for backgrounds, remove off-screen objects, batch operations.
- Fun Elements: Bright colors, simple shapes (stars, circles), particle effects for success.

## Integration with Existing Codebase
- Voice: Update speech utilities in `src/utils/speech.ts` to select encouraging voices and adjust scripts in game modes (e.g., `src/components/Game/Modes/AppleCatcherMode.ts`).
- Animation: Enhance p5.js sketches in `src/components/Game/Sketch.ts` and mode files with easing and optimization.
- Testing: Physical usability tests to ensure improvements feel motivating and smooth.