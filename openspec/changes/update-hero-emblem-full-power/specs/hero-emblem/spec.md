# Spec Delta

## MODIFIED Requirements

### Requirement: Full power animation
When the emblem is fully powered, it SHALL loop a full power animation: the emblem spins constantly at one turn every second, all six drop windows flash lightning sparks together, energy runs along the pulsing yellow line, and the lion buzzes while the emblem itself does not shake.

#### Scenario: Full power
- **WHEN** the app switches the emblem to full power
- **THEN** the emblem spins continuously, one full turn per second, and all six sparks flash at the same moments

### Requirement: Reduced motion
The emblem SHALL show no animation when the device asks for reduced motion, while still showing progress. In full power it SHALL show all six lightning sparks as a still picture.

#### Scenario: Reduced motion on
- **WHEN** the device's reduced-motion setting is on
- **THEN** the emblem is still, and the progress line and fill still reflect the current value

#### Scenario: Reduced motion at full power
- **WHEN** the device's reduced-motion setting is on and the emblem is in full power
- **THEN** all six lightning sparks are shown, without moving or flashing
