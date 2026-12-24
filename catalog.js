window.seed={
  "products": [
    {
      "id": "flex",
      "name": "Robo Flex",
      "category": "Line following",
      "description": "Tune a robot to stay on track through bends and straights.",
      "spec": "Arduino Nano · 16 MHz|Reads the line sensors and adjusts steering. Exact MCU variant to confirm.\n10-channel infrared array|Measures reflected light to locate the line under the chassis.\nTwo N20 gear motors|600 RPM target. Changing the speed difference turns the robot.\nTB6612FNG driver|Controls both motor channels using direction and PWM signals.\nPower|7.4 V 2S battery concept. Regulation and capacity pending.\nFrame|Open truss with front sensor mount. Material and dimensions pending.\nProgramming|Proposed Arduino IDE via USB. Compare steering gains and test maze turns.",
      "prefs": [
        "Line tracking",
        "Maze practice"
      ],
      "image": "",
      "active": true,
      "position": 0
    },
    {
      "id": "quest",
      "name": "ROBO QUEST",
      "category": "QR navigation",
      "description": "Plan a route using QR markers and a phone camera.",
      "spec": "Controller|Candidate ESP32 board receives movement commands. Final microcontroller pending.\nVision|A mounted smartphone camera reads QR markers. Phone supplied by the user.\nCommunication|Proposed Bluetooth or Wi-Fi link from a companion app.\nDrive|Four-wheel chassis with proposed geared motors and dual motor driver. RPM pending.\nPower|Robot battery rating pending. Phone uses its own battery.\nFrame|Chassis and phone mount. Material and dimensions pending.\nProgramming|Proposed Arduino IDE and phone app. Test route sequences with the QR simulator.",
      "prefs": [
        "Bluetooth",
        "Wi-Fi"
      ],
      "image": "",
      "active": true,
      "position": 1
    },
    {
      "id": "race",
      "name": "Robo Race",
      "category": "RC ground vehicles",
      "description": "Explore how gearing and traction change cornering.",
      "spec": "Controller|ESP32 is a candidate for wireless commands and motor control. The final MCU and radio are unconfirmed.\nDrivetrain|Four wheels and a high-torque geared drive. Motor RPM and driver current rating pending.\nMotor driver|Proposed dual H-bridge to vary speed and direction.\nRadio and sensing|Receiver under evaluation. No dedicated sensors confirmed.\nPower|Battery voltage and capacity pending drivetrain tests.\nChassis|Modular mounts for drivetrain experiments. Dimensions and material pending.\nProgramming|Proposed Arduino IDE. Compare traction and turning radius across surfaces.",
      "prefs": [
        "Grip tyres",
        "All-terrain tyres"
      ],
      "image": "",
      "active": true,
      "position": 2
    },
    {
      "id": "craft",
      "name": "Robo Craft",
      "category": "Aeromodelling",
      "description": "Explore wing geometry and balance with a foamboard trainer.",
      "spec": "Control|Radio receiver and servos under evaluation. No separate programmable microcontroller confirmed.\nAirframe|5 mm foamboard concept with a NACA 4412 target profile. Wingspan and mass pending.\nPropulsion|Proposed brushless motor with an electronic speed controller. Motor rating and RPM pending.\nControl surfaces|Servos move the surfaces that change pitch, roll and yaw.\nPower|Battery capacity and voltage pending propulsion selection.\nRadio and sensors|Radio protocol pending. No onboard navigation sensors confirmed.\nLearning goal|Study lift, balance and control surfaces. No firmware environment selected.",
      "prefs": [
        "Airframe study",
        "Control surface study"
      ],
      "image": "",
      "active": true,
      "position": 3
    }
  ],
  "items": [
    {
      "id": "flex0",
      "product": "flex",
      "name": "Chassis only",
      "kind": "frame",
      "price": 799,
      "stock": 20,
      "active": true
    },
    {
      "id": "flex1",
      "product": "flex",
      "name": "Complete kit",
      "kind": "kit",
      "price": 4499,
      "stock": 20,
      "active": true
    },
    {
      "id": "flex2",
      "product": "flex",
      "name": "Core electronics kit",
      "kind": "core",
      "price": 1299,
      "stock": 20,
      "active": true
    },
    {
      "id": "flex3",
      "product": "flex",
      "name": "Arduino Nano",
      "kind": "part",
      "price": 250,
      "stock": 20,
      "active": true
    },
    {
      "id": "flex4",
      "product": "flex",
      "name": "N20 gear motor",
      "kind": "part",
      "price": 150,
      "stock": 5,
      "active": true
    },
    {
      "id": "flex5",
      "product": "flex",
      "name": "10-channel IR array",
      "kind": "part",
      "price": 350,
      "stock": 20,
      "active": true
    },
    {
      "id": "flex6",
      "product": "flex",
      "name": "TB6612FNG driver",
      "kind": "part",
      "price": 180,
      "stock": 20,
      "active": true
    },
    {
      "id": "flex7",
      "product": "flex",
      "name": "2S battery",
      "kind": "part",
      "price": 300,
      "stock": 20,
      "active": true
    },
    {
      "id": "quest0",
      "product": "quest",
      "name": "Chassis only",
      "kind": "frame",
      "price": 899,
      "stock": 20,
      "active": true
    },
    {
      "id": "quest1",
      "product": "quest",
      "name": "Complete kit",
      "kind": "kit",
      "price": 3499,
      "stock": 20,
      "active": true
    },
    {
      "id": "quest2",
      "product": "quest",
      "name": "Core electronics kit",
      "kind": "core",
      "price": 1599,
      "stock": 20,
      "active": true
    },
    {
      "id": "quest3",
      "product": "quest",
      "name": "ESP32 board",
      "kind": "part",
      "price": 450,
      "stock": 20,
      "active": true
    },
    {
      "id": "quest4",
      "product": "quest",
      "name": "Geared DC motor",
      "kind": "part",
      "price": 190,
      "stock": 5,
      "active": true
    },
    {
      "id": "quest5",
      "product": "quest",
      "name": "Dual motor driver",
      "kind": "part",
      "price": 300,
      "stock": 20,
      "active": true
    },
    {
      "id": "quest6",
      "product": "quest",
      "name": "Battery pack",
      "kind": "part",
      "price": 450,
      "stock": 20,
      "active": true
    },
    {
      "id": "race0",
      "product": "race",
      "name": "Chassis only",
      "kind": "frame",
      "price": 999,
      "stock": 20,
      "active": true
    },
    {
      "id": "race1",
      "product": "race",
      "name": "Complete kit",
      "kind": "kit",
      "price": 3999,
      "stock": 20,
      "active": true
    },
    {
      "id": "race2",
      "product": "race",
      "name": "Core electronics kit",
      "kind": "core",
      "price": 1799,
      "stock": 20,
      "active": true
    },
    {
      "id": "race3",
      "product": "race",
      "name": "ESP32 board",
      "kind": "part",
      "price": 450,
      "stock": 20,
      "active": true
    },
    {
      "id": "race4",
      "product": "race",
      "name": "Geared DC motor",
      "kind": "part",
      "price": 220,
      "stock": 5,
      "active": true
    },
    {
      "id": "race5",
      "product": "race",
      "name": "Dual H-bridge",
      "kind": "part",
      "price": 280,
      "stock": 20,
      "active": true
    },
    {
      "id": "race6",
      "product": "race",
      "name": "RC receiver",
      "kind": "part",
      "price": 500,
      "stock": 20,
      "active": true
    },
    {
      "id": "race7",
      "product": "race",
      "name": "Battery pack",
      "kind": "part",
      "price": 500,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft0",
      "product": "craft",
      "name": "Airframe only",
      "kind": "frame",
      "price": 1199,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft1",
      "product": "craft",
      "name": "Complete kit",
      "kind": "kit",
      "price": 5499,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft2",
      "product": "craft",
      "name": "Core electronics kit",
      "kind": "core",
      "price": 2899,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft3",
      "product": "craft",
      "name": "Brushless motor",
      "kind": "part",
      "price": 850,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft4",
      "product": "craft",
      "name": "Electronic speed controller",
      "kind": "part",
      "price": 650,
      "stock": 5,
      "active": true
    },
    {
      "id": "craft5",
      "product": "craft",
      "name": "Micro servo",
      "kind": "part",
      "price": 180,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft6",
      "product": "craft",
      "name": "Radio receiver",
      "kind": "part",
      "price": 750,
      "stock": 20,
      "active": true
    },
    {
      "id": "craft7",
      "product": "craft",
      "name": "Battery pack",
      "kind": "part",
      "price": 800,
      "stock": 20,
      "active": true
    }
  ]
};