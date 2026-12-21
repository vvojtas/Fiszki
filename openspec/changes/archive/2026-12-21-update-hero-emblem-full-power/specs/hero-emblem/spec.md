# Spec Delta

## MODIFIED Requirements

### Requirement: Full power animation
When the emblem is fully powered, it SHALL loop a full power animation: the emblem spins constantly at one turn every 2 seconds, all six drop windows flash lightning sparks together, energy runs along the pulsing yellow line, and the lion's eyes turn yellow; neither the emblem nor the lion shakes.

#### Scenario: Full power
- **WHEN** the app switches the emblem to full power
- **THEN** the emblem spins continuously, one full turn every 2 seconds, all six sparks flash at the same moments, and the lion's eyes are yellow and its head does not shake

### Requirement: Reduced motion
The emblem SHALL show no animation when the device asks for reduced motion, while still showing progress. In full power it SHALL show all six lightning sparks as a still picture.

#### Scenario: Reduced motion on
- **WHEN** the device's reduced-motion setting is on
- **THEN** the emblem is still, and the progress line and fill still reflect the current value

#### Scenario: Reduced motion at full power
- **WHEN** the device's reduced-motion setting is on and the emblem is in full power
- **THEN** all six lightning sparks are shown, without moving or flashing
