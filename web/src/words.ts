const zh = {
  title: "装扮圣诞树",
  about: "挂彩球、绕彩灯、放上星星，把圣诞树打扮漂亮。更多免费游戏：",
  scene: "圣诞树装扮画面",
  photoTitle: "圣诞照片",
  photoAlt: "你装扮的圣诞树",
  photoHint: "也可以长按图片保存",
  photoSave: "保存照片",
  rules: [
    { heading: "挂彩球", text: "先选一个，再点树上的空位就能挂，也可以直接拖上去。" },
    { heading: "绕彩灯", text: "选一种灯，用手指在树上画，灯就跟着绕。点“自动绕”会帮你绕好。" },
    { heading: "树下的礼物", text: "在“树下”选礼物、小熊或小火车，点树下的空地就放好。" },
    { heading: "调整", text: "点树上的装饰可以变大、变小或拿掉。拖到树外面，它会掉下来。" },
    { heading: "点亮", text: "装扮好了按“点亮”，再拍一张圣诞照片。" },
  ],
};

const en: typeof zh = {
  title: "Christmas Tree",
  about: "Baubles, lights and a star: make the tree beautiful. More free games:",
  scene: "Christmas tree scene",
  photoTitle: "Christmas photo",
  photoAlt: "The tree you decorated",
  photoHint: "You can also press and hold the picture to save it",
  photoSave: "Save photo",
  rules: [
    { heading: "Hang baubles", text: "Pick one, then tap a free spot on the tree, or drag it there." },
    { heading: "Wind the lights", text: "Pick a string, then draw on the tree with a finger. Auto winds it for you." },
    { heading: "Under the tree", text: "Open Below, pick a gift, a teddy or a train, then tap the ground." },
    { heading: "Change your mind", text: "Tap a decoration to make it bigger, smaller or take it off. Drag it off the tree and it falls." },
    { heading: "Light it up", text: "When it looks right, light it up and take a photo." },
  ],
};

export const lang: "zh" | "en" = /^zh/i.test(navigator.language || "en") ? "zh" : "en";
export const words = lang === "zh" ? zh : en;
