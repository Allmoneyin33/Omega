#!/bin/bash
# 1. NAVIGATE TO OS ROOT
# cd ~/ALLMONEYIN33_OS/ 
# (Assuming you are in the project root)

# 2. BUILD AND DEPLOY TO CLOUD RUN (GHOSTCHAIN-AI-SAFEFI)
gcloud run deploy ghostchain-ai-safefi \
  --source . \
  --region us-west1 \
  --allow-unauthenticated \
  --project ghostchain-ai-safefi-722411642922
