import asyncio
import websockets
import json

class HighSpeedTradingBridge:
    def __init__(self, feed_uri):
        self.feed_uri = feed_uri
        # Thread-safe async queue to decouple ingestion from processing
        self.packet_queue = asyncio.Queue()

    async def socket_producer(self):
        """Dedicated high-priority loop focused solely on wire ingestion."""
        while True:
            try:
                async with websockets.connect(self.feed_uri) as ws:
                    # Send authentication/subscription payloads here
                    while True:
                        raw_packet = await ws.recv()
                        # Instantly offload packet to queue; zero processing allowed here
                        await self.packet_queue.put(raw_packet)
            except (websockets.ConnectionClosed, Exception) as e:
                # Immediate, silent reconnection logic with minimal backoff
                await asyncio.sleep(0.5)

    async def strategy_consumer(self):
        """Isolated execution loop to parse data and run trading signals."""
        while True:
            raw_packet = await self.packet_queue.get()
            
            # Parsing and business logic happen safely away from the network layer
            market_data = json.loads(raw_packet)
            
            # --- Inline Strategy Calculations & Order Execution Logic ---
            
            self.packet_queue.task_done()

    async def run(self):
        # Concurrently execute both loops
        await asyncio.gather(
            self.socket_producer(),
            self.strategy_consumer()
        )

if __name__ == "__main__":
    # Example initialization
    # bridge = HighSpeedTradingBridge("wss://api.exchange.com/stream")
    # asyncio.run(bridge.run())
    pass
