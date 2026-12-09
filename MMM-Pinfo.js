'use strict';

Module.register('MMM-Pinfo', {
    defaults: {
        refresh: 5000,
        itemAlign: 'left',
        labelAlign: 'left',
        valueAlign: 'center',
        labelSize: null,
        containerSize: null,
        header: 'Mirror Information',
        units: null,
        showIcons: false,
        theme: 'default',
        layout: 'default',
        mount: null,
        icons: {
            model: 'fas fa-desktop',
            serial: 'fas fa-fingerprint',
            os: 'fas fa-compact-disc',
            netType: 'fas fa-network-wired',
            ipv4: 'fas fa-globe',
            ipv6: 'fas fa-globe-americas',
            mac: 'fas fa-ethernet',
            netPing: 'fas fa-signal',
            ram: 'fas fa-memory',
            storage: 'fas fa-hdd',
            cpuType: 'fas fa-microchip',
            cpuUsage: 'fas fa-tachometer-alt',
            cpuTemp: 'fas fa-thermometer-half',
            cpuSpeed: 'fas fa-wave-square',
            uptime: 'fas fa-clock',
            magicmirror: 'fas fa-magic',
            node: 'fab fa-node-js',
            npm: 'fab fa-npm'
        },

        DEVICE: {
            labelModel: "Model",
            displayModel: true,
            orderModel: 1,

            labelSerial: 'Serial',
            displaySerial: true,
            orderSerial: 2
        },
        OS: {
            labelOs: 'OS',
            displayOs: false,
            orderOs: 3
        },
        NETWORK: {
            labelType: 'NET Type',
            displayType: false,
            orderType: 4,

            labelIPv4: 'IPv4',
            displayIPv4: true,
            orderIPv4: 5,

            labelIPv6: 'IPv6',
            displayIPv6: false,
            orderIPv6: 6,

            labelMac: 'MAC',
            displayMac: false,
            orderMac: 7,

            labelPing: 'Ping',
            displayPing: false,
            orderPing: 7,
            pingHost: null
        },
        RAM: {
            labelRam: 'RAM',
            displayRam: true,
            orderRam: 8
        },
        STORAGE: {
            labelStorage: 'Storage',
            displayStorage: true,
            orderStorage: 9,
        },
        CPU: {
            labelType: 'CPU Type',
            displayType: false,
            orderType: 10,

            labelUsage: 'CPU Usage',
            displayUsage: false,
            orderUsage: 11,

            labelTemp: 'CPU Temp',
            displayTemp: true,
            orderTemp: 12,

            labelSpeed: 'CPU Speed',
            displaySpeed: false,
            orderSpeed: 10
        },
        UPTIME: {
            labelUptime: 'Uptime',
            displayUptime: false,
            orderUptime: 13,
        },
        VERSIONS: {
            labelMagicMirror: 'MagicMirror',
            displayMagicMirror: false,
            orderMagicMirror: 14,

            labelNode: 'Node.js',
            displayNode: false,
            orderNode: 15,

            labelNpm: 'npm',
            displayNpm: false,
            orderNpm: 16
        },
        WARNING: {
            enable: false,
            interval: 1000 * 60 * 5,
            check: {
                CPU_TEMP: 65,
                CPU_USAGE: 75,
                RAM_USED: 80,
                STORAGE_USED: 80,
                UNDER_VOLTAGE: true,
                THROTTLED: true
            }
        },
    },

    start: function() {
        this.item = 0;
        this.container = 0;
        this.lastWarningTimes = {};

        this.status = {
            DEVICE: {
                model: 'Loading...',
                serial: 'Loading...',
                throttled: null
            },
            OS: 'Loading...',
            NETWORK: {
                type: 'Loading...',
                ipv4: 'Loading...',
                ipv6: 'Loading...',
                mac: 'Loading...',
                ping: 'Loading...'
            },
            MEMORY: {
                total: 0,
                used: 0,
                percent: 0
            },
            STORAGE: {
                total: 0,
                used: 0,
                percent: 0
            },
            CPU: {
                type: 'Loading...',
                speed: 'Loading...',
                usage: 0,
                temp: 0
            },
            UPTIME: 'Loading...',
            VERSIONS: {
                magicmirror: 'Loading...',
                node: 'Loading...',
                npm: 'Loading...'
            },
        };

        this.config = this.merge({}, this.defaults, this.config);

        if (this.data.position === 'top_left' || this.data.position === 'bottom_left') {
            this.config.itemAlign = 'flex-start';
        } else if (this.data.position === 'top_right' || this.data.position === 'bottom_right') {
            this.config.itemAlign = 'flex-end';
        } else {
            this.config.header = null;
            this.config.itemAlign = 'center';
        }

        this.labelSize = this.computeLabelSize();
        this.containerSize = this.config.containerSize || 160;

        this.sendSocketNotification('CONFIG', this.config);
    },

    suspend: function() {
        this.hidden = true;
        this.sendSocketNotification('SUSPEND');
        Log.log("[ " + this.name + " ] is suspended.");
    },

    resume: function() {
        this.hidden = false;
        this.sendSocketNotification('RESUME');
        Log.log("[ " + this.name + " ] is resumed.");
    },

    getStyles: function () {
        return [this.file('MMM-Pinfo.css')];
    },

    getHeader: function() {
        if (this.config.header) {
            return this.data.header ? this.data.header : this.config.header;
        } else {
            return null;
        }
    },

    getDom: function() {
        let wrapper = document.createElement("div");
        wrapper.className = "Pinfo";

        const activeTheme = this.config.theme || this.config.colorScheme;
        if (activeTheme && activeTheme !== 'default') {
            wrapper.classList.add("theme-" + activeTheme);
        }

        if (this.config.layout && this.config.layout !== 'default') {
            wrapper.classList.add("layout-" + this.config.layout);
        }

        if (this.config.DEVICE.displayModel) wrapper.appendChild(this.getDomDeviceModel());
        if (this.config.DEVICE.displaySerial) wrapper.appendChild(this.getDomDeviceSerial());
        if (this.config.OS.displayOs) wrapper.appendChild(this.getDomOS());
        if (this.config.NETWORK.displayType) wrapper.appendChild(this.getDomNetworkType());
        if (this.config.NETWORK.displayIPv4) wrapper.appendChild(this.getDomNetworkIPv4());
        if (this.config.NETWORK.displayIPv6) wrapper.appendChild(this.getDomNetworkIPv6());
        if (this.config.NETWORK.displayMac) wrapper.appendChild(this.getDomNetworkMac());
        if (this.config.NETWORK.displayPing) wrapper.appendChild(this.getDomNetworkPing());
        if (this.config.RAM.displayRam) wrapper.appendChild(this.getDomMemory());
        if (this.config.STORAGE.displayStorage) wrapper.appendChild(this.getDomStorage());
        if (this.config.CPU.displayType) wrapper.appendChild(this.getDomCPUType());
        if (this.config.CPU.displaySpeed) wrapper.appendChild(this.getDomCPUSpeed());
        if (this.config.CPU.displayUsage) wrapper.appendChild(this.getDomCPUUsage());
        if (this.config.CPU.displayTemp) wrapper.appendChild(this.getDomCPUTemp());
        if (this.config.UPTIME.displayUptime) wrapper.appendChild(this.getDomUptime());
        if (this.config.VERSIONS.displayMagicMirror) wrapper.appendChild(this.getDomMagicMirrorVersion());
        if (this.config.VERSIONS.displayNode) wrapper.appendChild(this.getDomNodeVersion());
        if (this.config.VERSIONS.displayNpm) wrapper.appendChild(this.getDomNpmVersion());
        
        return wrapper;
    },

    createItemElement: function(order, labelText, valueText, iconKey) {
        let wrapper = document.createElement("div");
        wrapper.className = "item";
        wrapper.style.order = order;
        wrapper.style.justifyContent = this.config.itemAlign;

        let label = document.createElement("div");
        label.className = "label";
        this.applyLabelColumnSize(label);
        label.style.textAlign = this.config.labelAlign;

        if (this.config.showIcons && iconKey && this.config.icons && this.config.icons[iconKey]) {
            let icon = document.createElement("i");
            icon.className = this.config.icons[iconKey] + " item-icon";
            label.appendChild(icon);
        }

        let labelSpan = document.createElement("span");
        labelSpan.textContent = labelText;
        label.appendChild(labelSpan);

        let container = document.createElement("div");
        container.className = "container";
        this.applyValueColumnSize(container);

        let value = document.createElement("div");
        value.className = "value";
        value.textContent = valueText;
        value.style.textAlign = this.config.valueAlign;

        if (labelText && labelText.length > this.item) this.item = labelText.length;
        if (valueText && String(valueText).length > this.container) this.container = String(valueText).length;

        container.appendChild(value);
        label.style.order = order;
        container.style.order = order;
        wrapper.appendChild(label);
        wrapper.appendChild(container);
        
        return wrapper;
    },

    createBarItemElement: function(order, labelText, totalContent, usedContent, percentValue, iconKey) {
        let wrapper = document.createElement("div");
        wrapper.className = "item";
        wrapper.style.order = order;
        wrapper.style.justifyContent = this.config.itemAlign;

        let label = document.createElement("div");
        label.className = "label";
        this.applyLabelColumnSize(label);
        label.style.textAlign = this.config.labelAlign;

        if (this.config.showIcons && iconKey && this.config.icons && this.config.icons[iconKey]) {
            let icon = document.createElement("i");
            icon.className = this.config.icons[iconKey] + " item-icon";
            label.appendChild(icon);
        }

        let labelSpan = document.createElement("span");
        labelSpan.textContent = labelText;
        label.appendChild(labelSpan);

        let container = document.createElement("div");
        container.className = "container";
        this.applyValueColumnSize(container);

        let total = document.createElement("div");
        total.className = "total";
        
        if (typeof totalContent === 'string') {
            total.innerHTML = totalContent;
        } else if (totalContent !== null && totalContent !== undefined) {
            total.textContent = totalContent;
        }

        let used = document.createElement("div");
        used.style.opacity = "0.75";
        
        const clampedPercent = Math.max(0, Math.min(100, Math.round(percentValue || 0)));
        used.style.width = clampedPercent + "%";
        
        if (usedContent) {
            used.innerHTML = usedContent;
        }

        let step = this.getLevel(percentValue, -1);
        used.className = "bar step" + step;

        if (labelText && labelText.length > this.item) this.item = labelText.length;

        total.appendChild(used);
        container.appendChild(total);
        label.style.order = order;
        container.style.order = order;
        wrapper.appendChild(label);
        wrapper.appendChild(container);
        
        return wrapper;
    },

    getDomDeviceModel: function() {
        const item = this.createItemElement(
            this.config.DEVICE.orderModel,
            this.config.DEVICE.labelModel,
            this.status.DEVICE.model,
            'model'
        );

        if (this.status.DEVICE && this.status.DEVICE.throttled) {
            const thr = this.status.DEVICE.throttled;
            const valueEl = item.querySelector('.value');
            if (valueEl) {
                if (thr.underVoltage) {
                    const bolt = document.createElement('i');
                    bolt.className = 'fas fa-bolt warning-indicator danger';
                    bolt.title = 'Under-voltage detected!';
                    valueEl.appendChild(bolt);
                } else if (thr.currentlyThrottled) {
                    const flame = document.createElement('i');
                    flame.className = 'fas fa-fire warning-indicator';
                    flame.title = 'CPU Throttled!';
                    valueEl.appendChild(flame);
                }
            }
        }

        return item;
    },

    getDomDeviceSerial: function() {
        return this.createItemElement(
            this.config.DEVICE.orderSerial,
            this.config.DEVICE.labelSerial,
            this.status.DEVICE.serial,
            'serial'
        );
    },

    getDomOS: function() {
        return this.createItemElement(
            this.config.OS.orderOs,
            this.config.OS.labelOs,
            this.status.OS,
            'os'
        );
    },

    getDomNetworkType: function() {
        return this.createItemElement(
            this.config.NETWORK.orderType,
            this.config.NETWORK.labelType,
            this.status.NETWORK.type,
            'netType'
        );
    },

    getDomNetworkIPv4: function() {
        return this.createItemElement(
            this.config.NETWORK.orderIPv4,
            this.config.NETWORK.labelIPv4,
            this.status.NETWORK.ipv4,
            'ipv4'
        );
    },

    getDomNetworkIPv6: function() {
        return this.createItemElement(
            this.config.NETWORK.orderIPv6,
            this.config.NETWORK.labelIPv6,
            this.status.NETWORK.ipv6,
            'ipv6'
        );
    },

    getDomNetworkMac: function() {
        return this.createItemElement(
            this.config.NETWORK.orderMac,
            this.config.NETWORK.labelMac,
            this.status.NETWORK.mac,
            'mac'
        );
    },

    getDomNetworkPing: function() {
        return this.createItemElement(
            this.config.NETWORK.orderPing,
            this.config.NETWORK.labelPing,
            this.status.NETWORK.ping,
            'netPing'
        );
    },

    getDomCPUType: function() {
        return this.createItemElement(
            this.config.CPU.orderType,
            this.config.CPU.labelType,
            this.status.CPU.type,
            'cpuType'
        );
    },

    getDomCPUSpeed: function() {
        return this.createItemElement(
            this.config.CPU.orderSpeed,
            this.config.CPU.labelSpeed,
            this.status.CPU.speed,
            'cpuSpeed'
        );
    },

    getDomMagicMirrorVersion: function() {
        return this.createItemElement(
            this.config.VERSIONS.orderMagicMirror,
            this.config.VERSIONS.labelMagicMirror,
            this.status.VERSIONS.magicmirror,
            'magicmirror'
        );
    },

    getDomNodeVersion: function() {
        return this.createItemElement(
            this.config.VERSIONS.orderNode,
            this.config.VERSIONS.labelNode,
            this.status.VERSIONS.node,
            'node'
        );
    },

    getDomNpmVersion: function() {
        return this.createItemElement(
            this.config.VERSIONS.orderNpm,
            this.config.VERSIONS.labelNpm,
            this.status.VERSIONS.npm,
            'npm'
        );
    },

    getDomUptime: function() {
        return this.createItemElement(
            this.config.UPTIME.orderUptime,
            this.config.UPTIME.labelUptime,
            this.status.UPTIME,
            'uptime'
        );
    },

    getDomCPUTemp: function() {
        const rawTemp = parseFloat(this.status.CPU.temp) || 0;
        let units = this.config.units;
        
        if (!units && typeof config !== 'undefined' && config.units) {
            units = config.units;
        }

        let tempText;
        
        if (units === 'imperial') {
            tempText = Math.round(rawTemp * 9/5 + 32) + '°F';
        } else {
            tempText = rawTemp.toFixed(1) + '°C';
        }

        return this.createBarItemElement(
            this.config.CPU.orderTemp,
            this.config.CPU.labelTemp,
            tempText,
            '',
            rawTemp,
            'cpuTemp'
        );
    },

    getDomCPUUsage: function() {
        const usage = parseFloat(this.status.CPU.usage) || 0;
        
        return this.createBarItemElement(
            this.config.CPU.orderUsage,
            this.config.CPU.labelUsage,
            " &nbsp;",
            Math.round(usage) + "%",
            usage,
            'cpuUsage'
        );
    },

    getDomMemory: function() {
        const percent = parseFloat(this.status.MEMORY.percent) || 0;
        
        return this.createBarItemElement(
            this.config.RAM.orderRam,
            this.config.RAM.labelRam,
            this.status.MEMORY.total,
            this.status.MEMORY.used,
            percent,
            'ram'
        );
    },

    getDomStorage: function() {
        const percent = parseFloat(this.status.STORAGE.percent) || 0;

        return this.createBarItemElement(
            this.config.STORAGE.orderStorage,
            this.config.STORAGE.labelStorage,
            this.status.STORAGE.total,
            this.status.STORAGE.used,
            percent,
            'storage'
        );
    },

    checkWarning: function() {
        if (!this.config.WARNING || !this.config.WARNING.enable) return;

        const interval = typeof this.config.WARNING.interval === 'number' ? this.config.WARNING.interval : 1000 * 60 * 5;
        const now = Date.now();

        const checks = this.config.WARNING.check || {};

        for (let name in checks) {
            const checkValue = checks[name];
            let actualValue = null;
            let metricKey = name;

            if (name === "CPU_TEMP") {
                actualValue = parseFloat(this.status.CPU.temp);
            } else if (name === "CPU_USAGE") {
                actualValue = parseFloat(this.status.CPU.usage);
            } else if (name === "RAM_USED" || name === "MEMORY_USED") {
                actualValue = parseFloat(this.status.MEMORY.percent);
                metricKey = "RAM_USED";
            } else if (name === "STORAGE_USED") {
                actualValue = parseFloat(this.status.STORAGE.percent);
            }

            if (actualValue !== null && !isNaN(actualValue) && actualValue > checkValue) {
                const lastTime = this.lastWarningTimes[metricKey] || 0;
                if (now - lastTime >= interval) {
                    this.lastWarningTimes[metricKey] = now;
                    this.showWarning(name, actualValue, checkValue);
                }
            }
        }

        if (this.status.DEVICE && this.status.DEVICE.throttled) {
            const thr = this.status.DEVICE.throttled;
            if (checks.UNDER_VOLTAGE && thr.underVoltage) {
                const lastTime = this.lastWarningTimes['UNDER_VOLTAGE'] || 0;
                if (now - lastTime >= interval) {
                    this.lastWarningTimes['UNDER_VOLTAGE'] = now;
                    this.showWarning("Power Supply", "Low Voltage Detected", "Check power adapter");
                }
            }
            if (checks.THROTTLED && thr.currentlyThrottled) {
                const lastTime = this.lastWarningTimes['THROTTLED'] || 0;
                if (now - lastTime >= interval) {
                    this.lastWarningTimes['THROTTLED'] = now;
                    this.showWarning("CPU Status", "Throttled", "Check cooling / heat sink");
                }
            }
        }
    },

    showWarning: function(name, value, check) {
        this.sendNotification("SHOW_ALERT", {
            type: "notification",
            title: this.name + " WARNING",
            message: name + " value " + value + " exceeds " + check
        });
    },

    getLevel: function(number, precision) {
        if (isNaN(number) || number === null || number === undefined) return 0;
        let factor = Math.pow(10, precision);
        let tempNumber = Math.round(Number(number) * factor);
        let level = tempNumber / factor;
        if (level < 0) return 0;
        if (level > 100) return 100;
        return level;
    },

    notificationReceived: function(notification, payload, sender) {
        if (notification === 'DOM_OBJECTS_CREATED') {
            //.....
        }
    },

    socketNotificationReceived: function(notification, payload) {
        if (notification === "STATUS") {
            this.status = payload;
            this.checkWarning();

            this.config.containerSize ? this.containerSize = this.config.containerSize : this.containerSize = (this.container * 7) + 10;
            this.labelSize = this.computeLabelSize();
            this.updateDom();
        }
    },

    getDisplayedLabels: function() {
        const c = this.config || {};
        const labels = [];
        if (c.DEVICE && c.DEVICE.displayModel) labels.push(c.DEVICE.labelModel);
        if (c.DEVICE && c.DEVICE.displaySerial) labels.push(c.DEVICE.labelSerial);
        if (c.OS && c.OS.displayOs) labels.push(c.OS.labelOs);
        if (c.NETWORK && c.NETWORK.displayType) labels.push(c.NETWORK.labelType);
        if (c.NETWORK && c.NETWORK.displayIPv4) labels.push(c.NETWORK.labelIPv4);
        if (c.NETWORK && c.NETWORK.displayIPv6) labels.push(c.NETWORK.labelIPv6);
        if (c.NETWORK && c.NETWORK.displayMac) labels.push(c.NETWORK.labelMac);
        if (c.NETWORK && c.NETWORK.displayPing) labels.push(c.NETWORK.labelPing);
        if (c.RAM && c.RAM.displayRam) labels.push(c.RAM.labelRam);
        if (c.STORAGE && c.STORAGE.displayStorage) labels.push(c.STORAGE.labelStorage);
        if (c.CPU && c.CPU.displayType) labels.push(c.CPU.labelType);
        if (c.CPU && c.CPU.displayUsage) labels.push(c.CPU.labelUsage);
        if (c.CPU && c.CPU.displayTemp) labels.push(c.CPU.labelTemp);
        if (c.UPTIME && c.UPTIME.displayUptime) labels.push(c.UPTIME.labelUptime);
        return labels;
    },

    applyLabelColumnSize: function(label) {
        // Pixel widths here become leftover empty space after "CPU Usage" and
        // inflate the visual gap. Let CSS grid size the column to max-content
        // unless the user set an explicit labelSize.
        if (this.config && this.config.labelSize) {
            label.style.width = this.config.labelSize + "px";
            label.style.flex = "0 0 " + this.config.labelSize + "px";
        } else {
            label.style.width = "auto";
            label.style.flex = "0 0 auto";
        }
    },

    applyValueColumnSize: function(container) {
        if (this.config && this.config.containerSize) {
            container.style.width = this.config.containerSize + "px";
        } else {
            container.style.width = "auto";
        }
        container.style.flex = "1 1 auto";
        container.style.minWidth = "0";
    },

    computeLabelSize: function() {
        if (this.config && this.config.labelSize) return this.config.labelSize;

        const labels = this.getDisplayedLabels();
        const maxLen = labels.reduce((max, label) => Math.max(max, String(label || '').length), 0);
        const measuredLen = Math.max(maxLen, this.item || 0);
        const iconPx = this.config && this.config.showIcons ? 32 : 0;
        return Math.max(48, measuredLen * 10 + iconPx);
    },

    merge: function(target, ...sources) {
        const toString = Object.prototype.toString;

        const isPlainObject = (value) => {
            return toString.call(value) === "[object Object]";
        };

        const cloneValue = (value) => {
            if (Array.isArray(value)) return value.slice();
            if (isPlainObject(value)) return this.merge({}, value);
            return value;
        };

        const output = isPlainObject(target) ? target : {};

        for (const source of sources) {
            if (!isPlainObject(source)) continue;

            for (const [key, sourceValue] of Object.entries(source)) {
                const targetValue = output[key];
                output[key] = isPlainObject(sourceValue) ? this.merge(isPlainObject(targetValue) ? targetValue : {}, sourceValue) : cloneValue(sourceValue);
            }
        }

        return output;
    }
});
