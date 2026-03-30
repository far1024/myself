import EventEmitter from 'eventemitter3';
import type { PhaserToReactEvents, ReactToPhaserEvents } from './events';

type AllEvents = PhaserToReactEvents & ReactToPhaserEvents;
export const eventBus = new EventEmitter<AllEvents>();
