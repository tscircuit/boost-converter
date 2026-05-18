import { MT3608 } from "imports/MT3608"
import { USBC } from "imports/USBC"

const INCH = 25.4
const BOARD_W = 1.43 * INCH
const BOARD_H = 0.6 * INCH
const BOARD_CENTER_X_IN = 0.565
const BOARD_CENTER_Y_IN = 0.3

const g = (xIn: number, yIn: number) => ({
  x: (xIn - BOARD_CENTER_X_IN) * INCH,
  y: (yIn - BOARD_CENTER_Y_IN) * INCH,
})

const rectPad = (
  x: number,
  y: number,
  width: number,
  height: number,
  ports: string[],
) => (
  <smtpad
    pcbX={x}
    pcbY={y}
    layer="top"
    shape="rect"
    width={`${width}mm`}
    height={`${height}mm`}
    portHints={ports}
  />
)

const inductorFootprint = (
  <footprint>
    {rectPad(-3, 0, 2.6, 3.5, ["pin1"])}
    {rectPad(3, 0, 2.6, 3.5, ["pin2"])}
    <silkscreenrect pcbX={0} pcbY={0} width="7mm" height="6.8mm" />
  </footprint>
)

const ss34Footprint = (
  <footprint>
    {rectPad(-2.0574, 0, 1.27, 1.471, ["pin1", "anode"])}
    {rectPad(2.0574, 0, 1.27, 1.471, ["pin2", "cathode"])}
    <silkscreenrect pcbX={0} pcbY={0} width="4mm" height="2.5mm" />
  </footprint>
)

const electrolyticFootprint = (
  <footprint>
    {rectPad(0, 1.5989, 2, 1.6, ["pin1", "pos"])}
    {rectPad(0, -1.5989, 2, 1.6, ["pin2", "neg"])}
    <silkscreenrect pcbX={0} pcbY={0} width="2.6mm" height="4.8mm" />
  </footprint>
)

const feedbackResistorFootprint = (
  <footprint>
    {rectPad(-0.6998, 0, 1, 1.1, ["pin1"])}
    {rectPad(0.6998, 0, 1, 1.1, ["pin2"])}
  </footprint>
)

const terminalBlockFootprint = (
  <footprint>
    <platedhole
      pcbX={0}
      pcbY={2.54}
      shape="circle"
      holeDiameter="1.778mm"
      outerDiameter="3.048mm"
      portHints={["pin1", "VOUT"]}
    />
    <platedhole
      pcbX={0}
      pcbY={-2.54}
      shape="circle"
      holeDiameter="1.778mm"
      outerDiameter="3.048mm"
      portHints={["pin2", "GND"]}
    />
    <silkscreenrect pcbX={-0.508} pcbY={0} width="7.62mm" height="10.16mm" />
  </footprint>
)

const inputCap = g(0.265, 0.17795)
const outputCap = g(0.735, 0.41795)
const inductor = g(0.43495, 0.45)
const diode = g(0.654, 0.188)
const controller = g(0.42995, 0.22495)
const rLow = g(0.50235, 0.05)
const rHigh = g(0.70735, 0.05)
const usbC = { x: -14.35, y: 0 }
const cc1 = { x: -9.7, y: 1.25 }
const cc2 = { x: -9.7, y: -1.75 }
const terminal = g(1.005, 0.3)

export default () => (
  <board
    width={`${BOARD_W}mm`}
    height={`${BOARD_H}mm`}
    layers={2}
    autorouter="auto-local"
    minTraceWidth="0.1mm"
    nominalTraceWidth="0.25mm"
    minTraceToPadEdgeClearance="0.05mm"
    minPadEdgeToPadEdgeClearance="0.05mm"
    minBoardEdgeClearance="0mm"
    pcbStyle={{ silkscreenFontSize: "0.75mm" }}
  >
    <USBC
      name="USB1"
      pcbX={usbC.x}
      pcbY={usbC.y}
      pcbRotation={-90}
      schX={-7}
      schY={0}
      connections={{
        A4B9: "net.V5",
        B4A9: "net.V5",
        A1B12: "net.GND",
        B1A12: "net.GND",
      }}
    />

    <resistor
      name="R_CC1"
      resistance="5.1k"
      footprint="0402"
      pcbX={cc1.x}
      pcbY={cc1.y}
      schX={-5.4}
      schY={-2.5}
      connections={{ pin1: ".USB1 > .A5", pin2: "net.GND" }}
    />

    <resistor
      name="R_CC2"
      resistance="5.1k"
      footprint="0402"
      pcbX={cc2.x}
      pcbY={cc2.y}
      schX={-4.2}
      schY={-2.5}
      connections={{ pin1: ".USB1 > .B5", pin2: "net.GND" }}
    />

    <chip
      name="X1"
      footprint={terminalBlockFootprint}
      pcbX={terminal.x}
      pcbY={terminal.y}
      schX={7}
      schY={0}
      pinLabels={{ pin1: "VOUT", pin2: "GND" }}
      connections={{ VOUT: "net.VOUT_12V", GND: "net.GND" }}
      pinAttributes={{
        VOUT: {
          providesPower: true,
          providesVoltage: "12V",
          requiresPower: true,
          requiresVoltage: "12V",
        },
        GND: { providesGround: true, requiresGround: true },
      }}
    />

    <MT3608
      name="U1"
      manufacturerPartNumber="MT3608"
      pcbRotation={90}
      pcbX={controller.x}
      pcbY={controller.y}
      schX={0}
      schY={0}
      pinLabels={{
        pin1: "SW",
        pin2: "GND",
        pin3: "FB",
        pin4: "EN",
        pin5: "IN",
        pin6: "NC",
      }}
      schPinArrangement={{
        leftSide: { direction: "top-to-bottom", pins: ["SW", "GND", "FB"] },
        rightSide: { direction: "bottom-to-top", pins: ["EN", "IN", "NC"] },
      }}
      connections={{
        SW: "net.SW",
        GND: "net.GND",
        FB: "net.FB",
        EN: "net.V5",
        IN: "net.V5",
      }}
    />

    <inductor
      name="L1"
      inductance="22uH"
      footprint={inductorFootprint}
      pcbX={inductor.x}
      pcbY={inductor.y}
      schX={-2.7}
      schY={2.5}
      connections={{ pin1: "net.V5", pin2: "net.SW" }}
    />

    <diode
      name="D1"
      manufacturerPartNumber="SS34"
      footprint={ss34Footprint}
      pcbX={diode.x}
      pcbY={diode.y}
      schX={2.9}
      schY={2.5}
      connections={{ anode: "net.SW", cathode: "net.VOUT_12V" }}
    />

    <capacitor
      name="C1"
      capacitance="22uF"
      maxVoltageRating="10V"
      polarized
      footprint={electrolyticFootprint}
      pcbX={inputCap.x}
      pcbY={inputCap.y}
      schX={-4}
      schY={-1.7}
      connections={{ pin1: "net.V5", pin2: "net.GND" }}
    />

    <capacitor
      name="C2"
      capacitance="22uF"
      maxVoltageRating="35V"
      polarized
      footprint={electrolyticFootprint}
      pcbX={outputCap.x}
      pcbY={outputCap.y}
      schX={4.3}
      schY={-1.7}
      connections={{ pin1: "net.VOUT_12V", pin2: "net.GND" }}
    />

    <resistor
      name="R1"
      resistance="62k"
      footprint={feedbackResistorFootprint}
      pcbX={rHigh.x}
      pcbY={rHigh.y}
      schX={4.8}
      schY={0.4}
      connections={{ pin1: "net.VOUT_12V", pin2: "net.FB" }}
    />

    <resistor
      name="R2"
      resistance="3.3k"
      footprint={feedbackResistorFootprint}
      pcbX={rLow.x}
      pcbY={rLow.y}
      schX={4.8}
      schY={-1.4}
      connections={{ pin1: "net.FB", pin2: "net.GND" }}
    />

    <silkscreentext text="12V" pcbX={9.15} pcbY={4.7} fontSize="1mm" />
    <silkscreentext text="GND" pcbX={9.2} pcbY={-4.7} fontSize="0.75mm" />
    <silkscreentext text="22uH" pcbX={-3.3} pcbY={6.3} fontSize="0.8mm" />
    <silkscreentext text="3k3" pcbX={-4.2} pcbY={-6.6} fontSize="0.75mm" />
    <silkscreentext text="62k" pcbX={5.2} pcbY={-6.6} fontSize="0.75mm" />

    {/* <copperpour connectsTo="net.GND" layer="top" clearance="0.25mm" />
    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.25mm" /> */}
  </board>
)
