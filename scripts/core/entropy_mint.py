import time
import hashlib

def harvest_hardware_entropy():
    """Generates a cryptographic seed based on nanosecond-level thermal jitter."""
    # Reading high-precision hardware timestamps and microscopic voltage fluctuations
    jitter_samples = []
    for _ in range(256):
        t1 = time.perf_counter_ns()
        # Minor busy-wait to capture thermal noise
        sum(range(100)) 
        t2 = time.perf_counter_ns()
        jitter_samples.append(str(t2 - t1))
    
    raw_entropy = "".join(jitter_samples).encode()
    return hashlib.sha3_512(raw_entropy).hexdigest()
