export type ResourceType = "Parts & suppliers" | "Open designs" | "Software" | "Guides & docs" | "Community";
export const RESOURCE_TYPES: ResourceType[] = ["Parts & suppliers", "Open designs", "Software", "Guides & docs", "Community"];

export type Resource = { phase: number; type: ResourceType; name: string; url: string; why: string };

export const RESOURCES: Resource[] = [
  { phase: 1, type: "Open designs", name: "InMoov", url: "https://inmoov.fr/", why: "Life-size open humanoid; reference for proportions and joint layout." },
  { phase: 1, type: "Open designs", name: "Poppy Project (GitHub)", url: "https://github.com/poppy-project", why: "Open humanoid with servo-based legs; compare joint counts." },
  { phase: 1, type: "Guides & docs", name: "ROBOTIS OP3 e-Manual", url: "https://emanual.robotis.com/docs/en/platform/op3/introduction/", why: "Documented small humanoid: degrees of freedom and dimensions." },
  { phase: 2, type: "Parts & suppliers", name: "Feetech (official)", url: "https://www.feetechrc.com/", why: "STS/SCS serial-bus servo specs and datasheets." },
  { phase: 2, type: "Parts & suppliers", name: "Waveshare serial bus servos", url: "https://www.waveshare.com/", why: "ST-series servos and matching driver boards." },
  { phase: 2, type: "Parts & suppliers", name: "Adafruit", url: "https://www.adafruit.com/", why: "IMUs (BNO085), buck converters and wiring." },
  { phase: 3, type: "Guides & docs", name: "Waveshare ST3215 wiki", url: "https://www.waveshare.com/wiki/ST3215_Servo", why: "Horn dimensions, mounting holes and servo setup." },
  { phase: 3, type: "Open designs", name: "Printables robotics models", url: "https://www.printables.com/search/models?q=servo%20bracket", why: "Printable servo brackets and horns to adapt to your frame." },
  { phase: 4, type: "Parts & suppliers", name: "Waveshare Bus Servo Adapter", url: "https://www.waveshare.com/wiki/Bus_Servo_Adapter_(A)", why: "TTL adapter for daisy-chained STS servos." },
  { phase: 4, type: "Guides & docs", name: "Battery University", url: "https://batteryuniversity.com/", why: "Safe LiPo / Li-ion charging, storage and protection." },
  { phase: 4, type: "Software", name: "Arduino core for ESP32", url: "https://docs.espressif.com/projects/arduino-esp32/en/latest/", why: "Program the ESP32 controller." },
  { phase: 5, type: "Software", name: "FT_SCServo_Debug / Feetech SDK", url: "https://github.com/ftservo/FTServo_Arduino", why: "Read position, set IDs and test one servo at a time." },
  { phase: 5, type: "Software", name: "Dynamixel SDK", url: "https://github.com/ROBOTIS-GIT/DynamixelSDK", why: "Reference servo SDK; useful if you add Dynamixel joints or port its examples." },
  { phase: 5, type: "Guides & docs", name: "Adafruit BNO085 guide", url: "https://learn.adafruit.com/adafruit-9-dof-orientation-imu-fusion-breakout-bno085", why: "Wiring and reading the IMU." },
  { phase: 6, type: "Software", name: "ROS 2", url: "https://docs.ros.org/", why: "Framework for coordinating the full body later." },
  { phase: 6, type: "Software", name: "MoveIt", url: "https://moveit.ai/", why: "Motion planning for arms and poses." },
  { phase: 6, type: "Community", name: "r/robotics", url: "https://www.reddit.com/r/robotics/", why: "Ask questions and share progress." },
  { phase: 6, type: "Community", name: "Let's Make Robots (RobotShop Community)", url: "https://community.robotshop.com/forum/c/letsmakerobots/10", why: "The old Let's Make Robots forum, now hosted by RobotShop." },
  { phase: 6, type: "Community", name: "Robotics Stack Exchange", url: "https://robotics.stackexchange.com/", why: "Detailed technical Q&A." },
];
