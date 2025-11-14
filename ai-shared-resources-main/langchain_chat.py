# CAT AI Integration Samples - Chat - Qwen 3 - LangChain Chat
#
# In this sample we show how invoke the Qwen 3 Chat REST API using the LangChain client and leveraging the model API compatibility with the OpenAI API specification.
#
# The sample implements a basic conversation with user and the AI assistant.
# The sample does not cover aspects like messages window, tokens limit, etc.
#
# Requirements:
# - Setup the python environment as described in the README.md
# - Set the environment variable QWEN3_API_KEY with the API key provided by the CAT AI team

import os
from langchain_openai import ChatOpenAI


# Qwen 3 REST API endpoints configuration
qwen_3_endpoint = "https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b"
api_key = os.environ.get("QWEN3_API_KEY")

# Init the OpenAI client pointing it to the Qwen 3 Text Generation Inference API
llm = ChatOpenAI(
        base_url = f"{qwen_3_endpoint}/v1",
        api_key = "-",                                  # The API key will be provided as custom header
        max_tokens=128,
        default_headers = {
            "x-api-key": api_key                    # Set the API key in the headers
        },
        model = "Qwen/Qwen3-32B"
    )

messages = [{
        "role": "system",
        "content": "/no_think You are a helpful virtual assistant."
    }]
while (user_message := input("USER: ")) != "exit":
    # Add the user message to the conversation
    messages.append({
        "role": "user",
        "content": user_message
    })

    response = llm.invoke(messages)

    assistant_message = {
        "role": "assistant",
        "content": response.content
    }
    messages.append(assistant_message)

    print("ASSISTANT:", assistant_message['content'])