# Data Model: Apple Catcher MVP

## Entities

### AppSettings
- **highContrast**: `boolean` (Default: `true`)
- **fontSizeMultiplier**: `number` (1.0 to 2.0)
- **appleSpeed**: `number` (1 to 10)
- **handSensitivity**: `number` (Collision radius)
- **appleSize**: `number` (Visual size)
- **soundVolume**: `number` (0 to 1)
- **language**: `string` ('en', 'fr', 'zh')

### GameState
- **status**: `'IDLE' | 'LOADING' | 'PLAYING' | 'WON'`
- **currentCount**: `number`
- **targetCount**: `number` (Default: 5)
- **lastCatchTime**: `number` (Timestamp)

### Apple
- **x**: `number`
- **y**: `number`
- **id**: `string`
- **isCaught**: `boolean`

### Hand
- **x**: `number`
- **y**: `number`
- **isActive**: `boolean`

## Relationships
- `GameState` uses `AppSettings` to determine physics (speed) and feedback (language).
- `Apple` and `Hand` coordinates are compared in the `p5.js` loop for collision detection.
- `Zustand` store persists `AppSettings` to `LocalStorage`.
