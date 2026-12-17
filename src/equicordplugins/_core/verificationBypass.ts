/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { EquicordDevs } from "@utils/constants";
import definePlugin, { StartAt } from "@utils/types";
import { FluxDispatcher } from "@webpack/common";

let origDispatch: (typeof FluxDispatcher)["dispatch"];

export default definePlugin({
    name: "VerificationBypass",
    description: "",
    authors: [EquicordDevs.ƒ], // this symbol is accepted? :skull:
    tags: ["Utility"],
    required: true,

    // implementing `stop` in a `required` plugin :skull:
    stop() {
        if (!origDispatch) origDispatch = FluxDispatcher.dispatch;
        FluxDispatcher.dispatch = origDispatch;
    },

    start() {
        if (!origDispatch) origDispatch = FluxDispatcher.dispatch;
        FluxDispatcher.dispatch = new Proxy(origDispatch, {
            apply(target, thisArg: typeof FluxDispatcher, argArray) {
                const { type } = argArray[0];
                // if messages fail to load, Discord ignores all messages. so, we larp.
                // tonotdo: figure out whatever else needs larping in order to fix.
                // note that almost nothing works,
                // I've only found out that joining & interacting in voice channels works.
                // (most importantly, screensharing and seeing others).
                // anything that using the gateway instead of REST works fine
                if (type === "LOAD_MESSAGES_FAILURE") {
                    const data = {
                        type: "LOAD_MESSAGES_SUCCESS",
                        channelId: argArray[0].channelId,
                        messages: [],
                        isBefore: false,
                        isAfter: false,
                        before: 0,
                        after: 0,
                        hasMoreBefore: false,
                        hasMoreAfter: false,
                        limit: 1,
                        jump: argArray[0].jump,
                        forICYMI: false,
                        isStale: false,
                        truncate: false,
                        avoidInitialScroll: false,
                        requestStartTime: Date.now(),
                    };
                    Reflect.apply(target, thisArg, [data]);
                    return;
                }
                return Reflect.apply(target, thisArg, argArray);
            },
        });
    },

    flux: {
        USER_REQUIRED_ACTION_UPDATE(e) {
            e.requiredAction = null;
        },
        CONNECTION_OPEN(e) {
            e.requiredAction = null;
        },
        // MESSAGE_DELETE(e) {
        //     console.log("MESSAGE_DELETE", e);
        // },
        // MESSAGE_DELETE_BULK(e) {
        //     console.log("MESSAGE_DELETE_BULK", e);
        // },
        // MESSAGE_UPDATE(e) {
        //     console.log("MESSAGE_UPDATE", e);
        // },
        // MESSAGE_CREATE(e) {
        //     console.log("MESSAGE_CREATE", e);
        // },
    },

    startAt: StartAt.WebpackReady,
});
